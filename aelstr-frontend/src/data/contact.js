const WA_NUMBER = '6289529026711';
const IG_USERNAME = 'ryalwaysv2';

export const waLink = (text) =>
  `https://wa.me/${WA_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const INSTAGRAM = {
  handle: `@${IG_USERNAME}`,
  url: `https://instagram.com/${IG_USERNAME}`,
};
