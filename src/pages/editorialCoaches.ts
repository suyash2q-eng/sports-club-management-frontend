export interface EditorialCoach {
  id: string;
  name: string;
  sport: string;
  role: string;
  bio: string;
  image: string;
  imageAlt: string;
  source: string;
  credit: string;
  license: string;
  width: number;
  height: number;
}

export const editorialCoaches: EditorialCoach[] = [
  {
    id: "pep-guardiola",
    name: "Pep Guardiola",
    sport: "Football",
    role: "Football manager",
    bio: "A multi-league manager whose sides are known for positional play, patient build-up and collective movement.",
    image: "/images/coach-portrait-pep-guardiola.jpg",
    imageAlt: "Pep Guardiola at a Champions League press conference in 2023",
    source: "https://commons.wikimedia.org/wiki/File:Josep_Guardiola_2023-10-04_Fu%C3%9Fball,_M%C3%A4nner,_UEFA_Champions_League,_RB_Leipzig_-_Manchester_City_FC_1DX_2797_(cropped).jpg",
    credit: "Steffen Prößdorf",
    license: "CC BY-SA 4.0",
    width: 640,
    height: 828,
  },
  {
    id: "kisik-lee",
    name: "Kisik Lee",
    sport: "Archery",
    role: "Olympic archery coach",
    bio: "An internationally respected recurve coach whose national-team work spans Australia, Korea and the United States.",
    image: "/images/coach-portrait-kisik-lee.jpg",
    imageAlt: "Archery coach Kisik Lee working with an athlete",
    source: "https://commons.wikimedia.org/wiki/File:Kisik_Lee.JPG",
    credit: "Clearinghouse for Sport, Australian Sports Commission",
    license: "CC BY-SA 4.0",
    width: 640,
    height: 434,
  },
  {
    id: "carl-lewis",
    name: "Carl Lewis",
    sport: "Athletics",
    role: "Head track & field coach, University of Houston",
    bio: "A nine-time Olympic gold medallist who now leads the University of Houston track and field programme.",
    image: "/images/coach-portrait-carl-lewis.jpg",
    imageAlt: "Carl Lewis at a Philadelphia Sports Hall of Fame ceremony",
    source: "https://commons.wikimedia.org/wiki/File:Carl_Lewis_(cropped).jpg",
    credit: "Bertolinephotos",
    license: "CC BY-SA 4.0",
    width: 640,
    height: 999,
  },
  {
    id: "dave-brailsford",
    name: "Dave Brailsford",
    sport: "Cycling",
    role: "Cycling performance director",
    bio: "A British cycling coach and sports director known for a detail-first approach to elite team performance.",
    image: "/images/coach-portrait-dave-brailsford.jpg",
    imageAlt: "Cycling coach Dave Brailsford at the 2007 British National Circuit Race Championships",
    source: "https://commons.wikimedia.org/wiki/File:David_Brailsford.jpg",
    credit: "Rambo's Revenge",
    license: "Public domain",
    width: 640,
    height: 943,
  },
  {
    id: "liu-guoliang",
    name: "Liu Guoliang",
    sport: "Table Tennis",
    role: "Player and coach",
    bio: "A table tennis grand-slam champion widely regarded as one of the sport’s most accomplished players and coaches.",
    image: "/images/coach-portrait-liu-guoliang.jpg",
    imageAlt: "Table tennis coach Liu Guoliang at the 2017 Asian Championships",
    source: "https://commons.wikimedia.org/wiki/File:Liu_Guoliang_ATTC2017.jpeg",
    credit: "XIAOYU TANG",
    license: "CC BY-SA 2.0",
    width: 640,
    height: 427,
  },
  {
    id: "gregory-gaultier",
    name: "Grégory Gaultier",
    sport: "Squash",
    role: "World champion and coach",
    bio: "A former world number one and world champion whose precision and intensity earned him the nickname ‘The General.’",
    image: "/images/coach-portrait-gregory-gaultier.jpg",
    imageAlt: "Squash champion Grégory Gaultier at the 2017 World Team Championships",
    source: "https://commons.wikimedia.org/wiki/File:Gr%C3%A9gory_Gaultier_2017.jpg",
    credit: "Dacoucou",
    license: "CC BY-SA 4.0",
    width: 640,
    height: 960,
  },
  {
    id: "karch-kiraly",
    name: "Karch Kiraly",
    sport: "Volleyball",
    role: "Volleyball coach and Olympic champion",
    bio: "A three-time Olympic gold medallist who moved from an extraordinary playing career into international coaching.",
    image: "/images/coach-portrait-karch-kiraly.jpg",
    imageAlt: "Volleyball coach Karch Kiraly in 2014",
    source: "https://commons.wikimedia.org/wiki/File:Karch_Kiraly_2014.jpg",
    credit: "therouterguy",
    license: "CC BY 2.0",
    width: 640,
    height: 819,
  },
];
