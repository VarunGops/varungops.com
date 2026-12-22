import unittest
import numpy as np
from prep_edges import prune, simplify, choose_tips, lay

def star():
    # soma 0; a long branch to +x that forks into two tips, one short twig
    P = np.array([[0,0],[100,0],[200,60],[200,-60],[100,4]], float)
    return P, np.array([-1,0,1,1,1])


class Edges(unittest.TestCase):
    def test_prune_drops_only_short_twigs(self):
        P, par = star()
        keep = prune(P, par, 10)
        assert keep.tolist() == [True, True, True, True, False]

    def test_simplify_keeps_ends_and_corners(self):
        L = np.array([[0,0],[5,.1],[10,0],[10,10]], float)
        assert simplify(L, .5).tolist() == [[0,0],[10,0],[10,10]]

    def test_tips_are_far_in_and_apart(self):
        P, par = star()
        t = choose_tips(P, par, prune(P, par, 10), n=2, gap=50, least=150)
        assert sorted(t) == [2, 3]

    def test_lay_turns_the_reach_into_the_page(self):
        P = np.array([[5,5],[5,105],[5,205]], float)
        Q = lay(P, soma=np.array([5,5.]), target=np.array([5,205.]))
        assert np.allclose(Q[0], [0,0]) and np.allclose(Q[-1], [200,0], atol=1e-6)


if __name__ == "__main__":
    unittest.main()
