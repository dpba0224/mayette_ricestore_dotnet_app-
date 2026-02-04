export const bannerImageOne = 'assets/sliders/rice_dinurado.png';
export const bannerImageTwo = 'assets/sliders/sugar_washed.png';
export const bannerImageThree = 'assets/sliders/flour_apf.png';

export interface BannerItem {
  id: number;
  image: string;
  title: string;
  subtitle: string;
  description: string;
}

export const bannerLists: BannerItem[] = [
  {
    id: 1,
    image: bannerImageOne,
    title: 'Rice',
    subtitle: 'Dinurado',
    description: 'Avail different varieties of rice that are suited to your needs!'
  },
  {
    id: 2,
    image: bannerImageTwo,
    title: 'Sugar',
    subtitle: 'Washed Sugar',
    description: 'Avail different varieties of sugar that are suited to your needs!'
  },
  {
    id: 3,
    image: bannerImageThree,
    title: 'Flour',
    subtitle: 'All Purpose Flour',
    description: 'Avail different varieties of flour that are suited to your needs!'
  }
];
