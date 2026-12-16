"""Run python script/test-monitor.py after changing the publishing adapter."""
import json
import runpy
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
publisher = runpy.run_path(str(ROOT / 'script' / 'publish-monitor'))
story = publisher['story']


class MonitorTests(unittest.TestCase):
    def setUp(self):
        methods = (ROOT / 'monitor' / 'methods.html').read_text()
        self.readings = publisher['recent_readings'](methods)
        self.data = json.JSONDecoder().raw_decode(methods.split('const DATA = ', 1)[1])[0]

    def test_chart_and_record_are_the_same_edition(self):
        index = (ROOT / 'monitor' / 'index.html').read_text()
        self.assertEqual(json.loads(index.split('readings: ')[1].splitlines()[0]), self.readings)
        self.assertLessEqual(len(self.readings), 9)
        self.assertEqual(self.readings[-1]['rating'], ['Low', 'Moderate', 'High', 'Very high'][self.data['now']['lv']])

    def test_new_rating(self):
        rows = [dict(label='Nov 2', gap=10, rating='Moderate'), dict(label='Nov 9', gap=8, rating='High')]
        lead = story(rows, self.data)
        self.assertIn('change to high', lead['headline'])
        self.assertIn('narrowed to 8%', lead['intro'])

    def test_missing_data_is_not_zero(self):
        rows = [dict(label='Nov 2', gap=10, rating='Low'), dict(label='Nov 9', gap=None, rating='Low')]
        self.assertNotIn('%', story(rows, self.data)['intro'])
        self.assertNotIn('fell', story(rows, self.data)['headline'])

    def test_do_not_claim_a_streak_without_two_declines(self):
        rows = [dict(label=str(i), gap=n, rating='Low') for i, n in enumerate([10, 8, 9])]
        self.assertNotIn('again', story(rows, self.data)['headline'])
        rows[-1]['gap'] = 8
        self.assertIn('unchanged', story(rows, self.data)['headline'])

    def test_reject_incomplete_build(self):
        with self.assertRaises(ValueError):
            publisher['build']('<main>No record</main>')


if __name__ == '__main__':
    unittest.main()
