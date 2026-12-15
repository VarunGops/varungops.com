import unittest
from verify import body_numbers, number_diff, dois


class BodyNumbers(unittest.TestCase):
    def test_doses_and_percentages_are_read_with_their_unit(self):
        self.assertEqual(body_numbers('Nimodipine 60 mg every 4 hours for 21 days; DCI in 30%.'),
                         ['60 mg', '4 hours', '21 days', '30%'])

    def test_footnote_text_is_ignored(self):
        self.assertEqual(body_numbers('About 85%.^[van Gijn 2007, Lancet 369:306]'), ['85%'])

    def test_ranges_are_one_figure(self):
        self.assertEqual(body_numbers('CPP 60–70 mmHg'), ['60–70 mmHg'])

    def test_unit_spelling_is_normalised(self):
        self.assertEqual(body_numbers('2 g, 2g, 2 grams'), ['2 g', '2 g', '2 g'])


class NumberDiff(unittest.TestCase):
    def test_a_changed_dose_shows_as_removed_and_added(self):
        removed, added = number_diff('Give 16 mg dexamethasone.', 'Give 8 mg dexamethasone.')
        self.assertEqual((removed, added), (['16 mg'], ['8 mg']))

    def test_rewording_with_the_same_figures_is_clean(self):
        self.assertEqual(number_diff('ICP over 22 mmHg is treated.', 'Treat when ICP exceeds 22 mmHg.'), ([], []))


class Dois(unittest.TestCase):
    def test_dois_are_found_in_both_spellings(self):
        text = 'x^[A, doi:10.1371/journal.pone.0204926] y^[B https://doi.org/10.1161/STR.0000000000000436]'
        self.assertEqual(dois(text), ['10.1371/journal.pone.0204926', '10.1161/STR.0000000000000436'])

    def test_brackets_inside_a_lancet_doi_are_kept(self):
        self.assertEqual(dois('(BASICS, doi:10.1016/S0140-6736(19)31603-4)'), ['10.1016/S0140-6736(19)31603-4'])


if __name__ == '__main__':
    unittest.main()
