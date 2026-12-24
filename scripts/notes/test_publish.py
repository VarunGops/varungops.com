import unittest
from publish import footnotes, wikilinks, callouts, convert, flashcards, see_also, live_titles, gather_questions, link_dois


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


class LoneSources(unittest.TestCase):
    def test_a_number_alone_under_a_table_says_what_it_is(self):
        src = '---\ntitle: "M"\nsources: ["S"]\n---\n| a |\n|---|\n| b |\n\n^[S]\n\nText.^[T]\n'
        out = convert(src, {})
        self.assertIn('\nSource:[^1]\n', out)
        self.assertIn('Text.[^2]', out)


class Tables(unittest.TestCase):
    def test_text_straight_after_a_table_stays_out_of_it(self):
        src = '---\ntitle: "M"\nsources: ["S"]\n---\n| a |\n|---|\n| b |\n^[S]\nText.\n'
        self.assertIn('| b |\n\nSource:[^1]\n\nText.', convert(src, {}))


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

    def test_a_box_straight_after_or_before_a_list_does_not_swallow_it(self):
        out = callouts('- one\n> [!warning] Harm\n> Body.\n- two')
        self.assertIn('- one\n\n<aside', out)
        self.assertIn('</aside>\n\n- two', out)


class Flashcards(unittest.TestCase):
    def test_a_question_and_answer_line_folds_its_answer_away(self):
        out = callouts(flashcards('#flashcards/neurology\nWhat is CPP?::**MAP − ICP**.^[S]\n\n- Q:: Which? :: **This** (why). #flashcards/surgery'))
        self.assertNotIn('#flashcards', out); self.assertNotIn('::', out)
        self.assertIn('<summary>What is CPP?</summary>\n\n**MAP − ICP**.^[S]', out)
        self.assertIn('<summary>Which?</summary>\n\n**This** (why).', out)

    def test_a_card_that_asks_without_a_question_mark_folds_too(self):
        out = callouts(flashcards('Name the red flags.::Fever; **sudden** onset.^[S]'))
        self.assertIn('<summary>Name the red flags.</summary>\n\nFever; **sudden** onset.^[S]', out)

    def test_a_heading_that_is_only_a_tag_becomes_test_yourself(self):
        self.assertEqual(flashcards('## #flashcards/neurosurgery'), '## Test yourself')

    def test_hidden_words_are_shown_in_bold(self):
        self.assertEqual(flashcards('- It is grade ==2==. #flashcards/neurosurgery'), '- It is grade **2**.')

    def test_consecutive_cards_each_get_their_own_box(self):
        self.assertEqual(callouts(flashcards('A?::1\nB?::2')).count('<details'), 2)


class GatherQuestions(unittest.TestCase):
    SRC = '## One\ntext\n> [!question]- A?\n> 1\nmore\n\n## Test Yourself\n- A fact.\n\n> [!question]- B?\n> 2\n\n## Two\nx\n\n## Sources and credits\n- S\n'

    def test_every_question_moves_to_one_place_before_the_sources(self):
        out = gather_questions(self.SRC)
        self.assertEqual(out.count('## Test yourself'), 1); self.assertNotIn('Test Yourself', out)
        self.assertTrue(out.index('## Two') < out.index('## Test yourself') < out.index('> [!question]- A?') < out.index('> [!question]- B?') < out.index('## Sources and credits'))
        self.assertIn('text\nmore', out)

    def test_facts_kept_among_the_questions_are_not_lost(self):
        out = gather_questions(self.SRC)
        self.assertTrue(out.index('> [!question]- B?') < out.index('### Facts to remember') < out.index('- A fact.') < out.index('## Sources'))

    def test_a_note_without_questions_is_unchanged(self):
        self.assertEqual(gather_questions('## One\nx\n'), '## One\nx\n')


class LinkDois(unittest.TestCase):
    def test_a_doi_becomes_a_link_whatever_it_contains(self):
        self.assertEqual(link_dois('Lancet 2004, doi:10.1016/S0140-6736(04)17188-2; Next.'), 'Lancet 2004, [doi:10.1016/S0140-6736(04)17188-2](<https://doi.org/10.1016/S0140-6736(04)17188-2>); Next.')

    def test_the_full_stop_after_it_is_not_part_of_it(self):
        self.assertEqual(link_dois('doi:10.1/ab.c.'), '[doi:10.1/ab.c](<https://doi.org/10.1/ab.c>).')


class SeeAlso(unittest.TestCase):
    TITLES = {'meningioma': 'meningioma'}

    def test_only_links_that_open_are_kept(self):
        src = 'x\n\n## See also\n- **Causes:** [[Glioma]] — a; [[Meningioma]] — b.\n- **Tests:**\n  - [[MRI]] — c.\n- **Same:**\n  - [[Meningioma]] — d.\n'
        self.assertEqual(see_also(src, self.TITLES).rstrip(), 'x\n\n## See also\n- **Causes:** [[Meningioma]] — b.\n- **Same:**\n  - [[Meningioma]] — d.')

    def test_the_section_goes_when_nothing_in_it_opens(self):
        self.assertEqual(see_also('x\n\n## See also\n- [[MRI]] — c.\n', self.TITLES).rstrip(), 'x')


class LiveTitles(unittest.TestCase):
    T = {'a': 'a', 'b': 'b'}

    def test_a_signed_off_note_links_only_to_signed_off_notes(self):
        self.assertEqual(live_titles('a', self.T, {'a'}), {'a': 'a'})

    def test_a_draft_links_to_everything(self):
        self.assertEqual(live_titles('b', self.T, {'a'}), self.T)


class Convert(unittest.TestCase):
    def test_front_matter_is_kept_to_what_the_site_needs_and_starts_as_a_draft(self):
        src = '---\ntitle: "Meningioma"\naliases: [a]\nspecialty: "Neurosurgery"\ntags: [x]\nsources: ["S"]\nsummary: "A tumour."\nchecked: "2026-12"\n---\n# Meningioma\n\nText.^[S]\n'
        out = convert(src, {'meningioma': 'meningioma'})
        self.assertTrue(out.startswith('---\ntitle: Meningioma\n'))
        self.assertIn('draft: true', out)
        self.assertIn('aliases: ["a"]', out)                       # the list page searches them
        self.assertNotIn('# Meningioma\n', out.split('---', 2)[2])   # the page prints its own heading
        self.assertIn('[^1]: S', out)


if __name__ == '__main__':
    unittest.main()
