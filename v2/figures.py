"""Use the same public figures in visible text, counters and accessible labels."""
import json
from pathlib import Path
import re

values = json.loads((Path(__file__).resolve().parents[1] / 'site/figures.json').read_text())
for key in ('active_members', 'alumni', 'chapter_awards', 'local_fundraising_usd', 'honorees'):
    if type(values[key]) is not int or values[key] < 0:
        raise ValueError(f'{key} must be a nonnegative whole number')
for key, limit in [('placement_percent', 100), ('chapter_gpa', 4), ('membership_gpa', 4)]:
    if type(values[key]) not in (int, float) or not 0 <= values[key] <= limit:
        raise ValueError(f'{key} must be a number from 0 to {limit}')
if int(values['placement_percent']) != values['placement_percent']:
    raise ValueError('Use a whole placement percentage for the Home counter')

display = {
    **{key: str(value) for key, value in values.items() if type(value) is int},
    'local_fundraising_usd': f"{values['local_fundraising_usd']:,}",
    'placement_percent': str(int(values['placement_percent'])),
    'chapter_gpa': f"{values['chapter_gpa']:.2f}",
    'membership_gpa': f"{values['membership_gpa']:.2f}".removesuffix('0'),
}

def render_figures(source):
    return re.sub(r'{{figure\.([a-z_]+)}}', lambda match: display[match[1]], source)
