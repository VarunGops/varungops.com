import unittest
from publish import footnotes, wikilinks, callouts, convert


class Footnotes(unittest.TestCase):
    def test_inline_footnotes_become_numbered_references(self):
        body, notes = footnotes('A claim.^[Greenberg, §27] Another.^[NICE NG232]')
        self.assertEqual(body, 'A claim.[^1] Another.[^2]')
        self.assertEqual(notes, ['Greenberg, §27', 'NICE NG232'])

    def test_brackets_inside_a_footnote_are_kept(self):
        body, notes = footnotes('X.^[See [ref] here]')
        self.assertEqual(notes, ['See [ref] here'])

    def test_the_same_source_twice_is_numbered_once(self):
        body, notes = footnotes('A.^[S] B.^[S]')
        self.assertEqual(body, 'A.[^1] B.[^1]')
        self.assertEqual(notes, ['S'])


class Wikilinks(unittest.TestCase):
    TITLES = {'meningioma': 'meningioma', 'gbs': 'guillain-barre-syndrome'}

    def test_a_published_note_becomes_a_link(self):
        self.assertEqual(wikilinks('See [[Meningioma]].', self.TITLES), 'See [Meningioma](/notes/meningioma/).')

    def test_an_alias_and_a_heading_are_honoured(self):
        self.assertEqual(wikilinks('[[GBS#Treatment|the GBS note]]', self.TITLES), '[the GBS note](/notes/guillain-barre-syndrome/)')

    def test_an_unpublished_note_becomes_plain_text(self):
        self.assertEqual(wikilinks('[[Glioma|gliomas]] and [[Ependymoma]]', self.TITLES), 'gliomas and Ependymoma')

    def test_embeds_are_dropped(self):
        self.assertEqual(wikilinks('![[figure.png]]', self.TITLES), '')


class Callouts(unittest.TestCase):
    def test_a_callout_becomes_a_box_with_its_title(self):
        out = callouts('> [!danger] ASDH is lethal\n> Body **bold**.\n\nAfter.')
        self.assertIn('<aside class="callout callout-danger">', out)
        self.assertIn('<p class="callout-title">ASDH is lethal</p>', out)
        self.assertIn('\nBody **bold**.\n', out)
        self.assertTrue(out.rstrip().endswith('After.'))

    def test_a_question_callout_folds_away_its_answer(self):
        out = callouts('> [!question] What is X?\n> It is Y.')
        self.assertIn('<details class="callout callout-question"><summary>What is X?</summary>', out)
        self.assertIn('</details>', out)

    def test_a_plain_quote_is_left_alone(self):
        self.assertEqual(callouts('> just a quote'), '> just a quote')


class Convert(unittest.TestCase):
    def test_front_matter_is_kept_to_what_the_site_needs_and_starts_as_a_draft(self):
        src = '---\ntitle: "Meningioma"\naliases: [a]\nspecialty: "Neurosurgery"\ntags: [x]\nsources: ["S"]\nsummary: "A tumour."\nchecked: "2026-12"\n---\n# Meningioma\n\nText.^[S]\n'
        out = convert(src, {'meningioma': 'meningioma'})
        self.assertTrue(out.startswith('---\ntitle: Meningioma\n'))
        self.assertIn('draft: true', out)
        self.assertNotIn('aliases', out)
        self.assertNotIn('# Meningioma\n', out.split('---', 2)[2])   # the page prints its own heading
        self.assertIn('[^1]: S', out)


if __name__ == '__main__':
    unittest.main()
