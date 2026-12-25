# How the drawings of the visitors are read (for coats.py). Lengths in units of the animal's height, measured in the drawing itself.
#   unit   pixels per height            views  figure, middle, ground line, where the animal's own middle lies
#   hide   what belongs to other parts  eyes   boxes in which dark strokes are eyes and are painted over
#   span   heights a part really shows  flat   parts cut straight out of a figure (wings, ears)
#   gain   fits the colours to the light in the app        spots  places where drawing and 3D body are compared
arc = lambda x, y, w=.075, h=.055: (x - w, y - h, x + w, y + h)
mirror = lambda L: [[(-x, y) for x, y in q] for q in L]
WING = [(-.10, .605), (-.02, .61), (.05, .585), (.10, .545), (.14, .49), (.165, .44), (.2, .395), (.225, .345), (.228, .3), (.2, .262), (.15, .268), (.118, .253), (.08, .252), (.02, .268), (-.045, .293), (-.105, .333), (-.158, .385), (-.19, .44), (-.197, .5), (-.185, .555), (-.15, .59)]
ARM = [[(.45, .62), (.285, .62), (.3, .5), (.318, .4), (.32, .33), (.31, .24), (.45, .24)]]
BEHIND = [[(.45, .62), (.27, .61), (.262, .5), (.27, .25), (.45, .25)]]
TUFT = [[(.2, .985), (.185, .91), (.235, .862), (.34, .86), (.34, 1.03), (.22, 1.03)]]
SHADE = [(.075, .27), (.235, .36), (.28, .25), (.1, .222)]  # deep shade behind the wing
CORNER = [(-.23, .64), (-.07, .64), (-.115, .575), (-.155, .52), (-.17, .44), (-.23, .44)]
SHEETS = {
    'robin': dict(unit=631, three=(265, 651), ox=-.05, half=-1, gain=[.95, .94, .97], colours=['#E0762F', '#9C7353', '#B9B0AA', '#EAE2D2'],
        views=dict(front=(0, 265, 646, 0), side=(2, 316, 651, -.05), back=(3, 266, 645, 0)), span=dict(body=(-1, .53), head=(.575, 9)),
        hide=dict(front=[[(-.09, .69), (-.05, .745), (0, .757), (.05, .745), (.09, .69), (.05, .64), (0, .625), (-.05, .64)], *ARM, *mirror(ARM), [(-.2, .15), (.2, .15), (.2, -.02), (-.2, -.02)]],
                  side=[[(-.52, .77), (-.352, .765), (-.35, .63), (-.52, .63)], WING, SHADE, [(.24, .36), (.5, .3), (.5, .1), (.24, .2)], [(-.15, .15), (.06, .15), (.06, -.02), (-.3, -.02)]],
                  back=[*BEHIND, *mirror(BEHIND), [(-.17, .335), (.17, .335), (.17, .12), (-.17, .12)], [(-.2, .13), (.2, .13), (.2, -.02), (-.2, -.02)]]),
        eyes=dict(front=[arc(-.1475, .735), arc(.1475, .735)], side=[arc(-.31, .735)]),
        flat=dict(wing=dict(view=(2, 316, 651), hide=[CORNER]), under=dict(view=(4, 312.5, 516), unit=501), over=dict(view=(4, 312.5, 516), unit=501, tint='#A17E5F', deep=.6)),
        spots=dict(belly=('front', 0, .24, .06), breast=('front', .1, .42, .05), brow=('front', .04, .8, .025), crown=('front', 0, .94, .03), flank=('side', -.2, .42, .02), back=('back', 0, .45, .08), nape=('back', .1, .8, .06), wing=('side', -.02, .48, .05), feather=('side', .12, .31, .02), beak=('front', 0, .715, .02), leg=('front', .125, .09, .015), toe=('front', .15, .03, .015), tail=('side', .4, .25, .02))),
    'owl': dict(unit=638, three=(266, 662), ox=-.07, half=-1, sharp=16, gain=[.95, .94, .91], colours=['#EFE4CC', '#A88670', '#C58B52', '#B5774A'],
        views=dict(front=(0, 267, 653, 0), side=(2, 306.5, 664, -.07), back=(3, 267, 651, 0)), span=dict(body=(-1, .525), head=(.572, 9)),
        hide=dict(front=[[(-.058, .68), (-.035, .725), (0, .75), (.035, .725), (.058, .68), (.035, .635), (0, .612), (-.035, .635)], *ARM, *mirror(ARM), *TUFT, *mirror(TUFT), [(-.24, .15), (.24, .15), (.24, -.02), (-.24, -.02)]],
                  side=[[(-.52, .76), (-.402, .75), (-.392, .63), (-.52, .62)], [(x - .02, y) for x, y in WING], [(x - .02, y) for x, y in SHADE], [(.235, .33), (.5, .31), (.5, .1), (.235, .2)], [(-.17, .155), (.03, .155), (.03, -.02), (-.3, -.02)], [(-.2, .93), (-.1, .855), (-.015, .89), (-.015, 1.03), (-.1, 1.02)]],
                  back=[*BEHIND, *mirror(BEHIND), *TUFT, *mirror(TUFT), [(-.17, .335), (.17, .335), (.17, .12), (-.17, .12)], [(-.24, .14), (.24, .14), (.24, -.02), (-.24, -.02)]]),
        eyes=dict(front=[arc(-.1425, .735), arc(.1425, .735)], side=[arc(-.327, .74)]),
        flat=dict(wing=dict(view=(2, 293.7, 664), hide=[CORNER]), under=dict(view=(4, 313, 519), unit=504), over=dict(view=(4, 313, 519), unit=504, tint='#A98A73', deep=.6)),
        spots=dict(belly=('front', .05, .2, .025), breast=('front', .05, .5, .025), brow=('front', .13, .84, .025), crown=('front', 0, .95, .03), flank=('side', -.22, .36, .015), back=('back', 0, .45, .08), nape=('back', .1, .8, .06), wing=('side', -.04, .48, .05), feather=('side', .1, .31, .02), beak=('front', 0, .705, .015), leg=('front', .13, .115, .02), toe=('front', .155, .035, .015), tail=('side', .38, .24, .02))),
}
