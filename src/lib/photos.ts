/**
 * Placeholder lifestyle photography, served from Unsplash under its free licence.
 * Replace `src` with your own campaign images (files in /public work too).
 * The site renders all photography in greyscale.
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=2000`;

export const photos = {
  heroWide: { src: u("1626408456883-d204eb57c763"), alt: "Figure in a black hoodie standing in front of a bare concrete wall" },
  heroTall: { src: u("1647610229306-3906b8f72539"), alt: "Figure in a black hoodie, hood up, hands pressed together in the dark" },
  blackBrick: { src: u("1673092147872-5ddb03194341"), alt: "Man wearing a plain black hoodie against a brick wall" },
  whiteWall: { src: u("1738486260590-23c954cf29b8"), alt: "Man wearing a plain white hoodie beside a pale stone wall" },
  whiteStudio: { src: u("1663573688938-2b3e7ea2ab33"), alt: "Woman wearing a white hoodie in a dark studio" },
  shield: { src: u("1513789181297-6f2ec112c0bc"), alt: "Person in a black hoodie raising a hand in front of their face" },
  garage: { src: u("1677538537484-324385aff147"), alt: "Man with his hood up in a parking garage" },
  concrete: { src: u("1564557287817-3785e38ec1f5"), alt: "Man in a pale hoodie leaning on a concrete pillar" },
  hooded: { src: u("1611817757591-c3f345024273"), alt: "Man with his hood up in front of an office block" },
  cuff: { src: u("1749381164289-6b03830ff2b9"), alt: "Close view of the sleeve and cuff of a grey hoodie" },
  back: { src: u("1542822319-b54d6adeb664"), alt: "Back of a man in a grey hoodie against black" },
  dusk: { src: u("1615320876716-0fc796a5010f"), alt: "Man in a dark hoodie outdoors at dusk" },
  floating: { src: u("1622567893612-a5345baa5c9a"), alt: "Black hoodie hanging in the air above snow" },
} as const;
