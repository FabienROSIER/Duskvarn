"""Naufrage : rectangular paint islands, in top-left atlas pixels."""
SIZE = 1024
TILES = {
    'coat':   (10, 10, 442, 437), 'cape':   (466, 10, 546, 388),
    'hood':   (10, 463, 254, 196), 'pants':  (278, 463, 174, 196),
    'boot':   (469, 414, 211, 208), 'bag':   (693, 414, 190, 208),
    'skin':   (900, 414, 112, 208), 'sleeve':(10, 675, 259, 217),
    'cape_edge':(465, 629, 126, 37),
    'strap':  (286, 677, 294, 67), 'rope':   (286, 761, 294, 79),
    'trim':   (288, 860, 292, 92), 'sole':   (602, 646, 188, 139),
    'brass':  (803, 646, 209, 139), 'dark':  (602, 805, 188, 128),
    'lining': (803, 805, 209, 137), 'glove': (10, 906, 259, 106),
}

def uv(name,u,v):
    x,y,w,h=TILES[name]
    return ((x+1+u*(w-2))/SIZE, 1-(y+1+v*(h-2))/SIZE)
