import { AnimalProductId, AnimalType, BuildingType, CraftedItemId, CropId, DecorType } from '../game/types';

export function CropIcon({ cropId, className = 'w-6 h-6' }: { cropId: CropId; className?: string }) {
  if (cropId === 'wheat') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 29V11" stroke="#9C7116" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="12.5" cy="18.5" rx="3" ry="5" transform="rotate(-32 12.5 18.5)" fill="#E6B43C" stroke="#8C620F" strokeWidth="1.2" />
        <ellipse cx="19.5" cy="18.5" rx="3" ry="5" transform="rotate(32 19.5 18.5)" fill="#F0C754" stroke="#8C620F" strokeWidth="1.2" />
        <ellipse cx="12.5" cy="12" rx="2.7" ry="4.5" transform="rotate(-32 12.5 12)" fill="#F2CC60" stroke="#8C620F" strokeWidth="1.2" />
        <ellipse cx="19.5" cy="12" rx="2.7" ry="4.5" transform="rotate(32 19.5 12)" fill="#E6B43C" stroke="#8C620F" strokeWidth="1.2" />
        <ellipse cx="16" cy="7.2" rx="2.6" ry="4.2" fill="#F5D36A" stroke="#8C620F" strokeWidth="1.2" />
      </svg>
    );
  }
  if (cropId === 'corn') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 5C11.8 5 9.8 10 9.8 16.5C9.8 22 12.2 26 16 26C19.8 26 22.2 22 22.2 16.5C22.2 10 20.2 5 16 5Z" fill="#F5CC3D" stroke="#A17A0E" strokeWidth="1.4" />
        <path d="M12.5 11H19.5M11.6 15.5H20.4M12.2 20H19.8M16 6V24" stroke="#C99816" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
        <path d="M16 27C11 26.5 6.8 22.5 6.2 16.5C9.5 17 13.5 19.8 16 27Z" fill="#59A344" stroke="#316124" strokeWidth="1.3" />
        <path d="M16 27C21 26.5 25.2 22.5 25.8 16.5C22.5 17 18.5 19.8 16 27Z" fill="#6BB851" stroke="#316124" strokeWidth="1.3" />
      </svg>
    );
  }
  if (cropId === 'carrot') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 11C13 6.5 9.5 5 8 7.5C7 9.5 11.2 11.2 16 11Z" fill="#4BA344" stroke="#2D6628" strokeWidth="1.2" />
        <path d="M16 11C19 6.5 22.5 5 24 7.5C25 9.5 20.8 11.2 16 11Z" fill="#5CB854" stroke="#2D6628" strokeWidth="1.2" />
        <path d="M16 11C14.8 6 16 3.5 16 3.5C17.2 6 17.2 8.8 16 11Z" fill="#3D8E38" stroke="#2D6628" strokeWidth="1.1" />
        <path d="M10.5 13C10.5 10.6 13 9.5 16 9.5C19 9.5 21.5 10.6 21.5 13C21.5 17.6 17.8 27.5 16 27.5C14.2 27.5 10.5 17.6 10.5 13Z" fill="#ED7A28" stroke="#9B440C" strokeWidth="1.4" />
        <path d="M13 15.5H16.5M14.5 20H18.5" stroke="#F8A866" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (cropId === 'potato') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="18" cy="19.5" rx="7.5" ry="5.5" transform="rotate(-12 18 19.5)" fill="#BA8B50" stroke="#6E4D24" strokeWidth="1.3" />
        <ellipse cx="13" cy="15.5" rx="7.5" ry="5.8" transform="rotate(14 13 15.5)" fill="#D2A265" stroke="#6E4D24" strokeWidth="1.4" />
        <circle cx="10.5" cy="14" r="1" fill="#8C6434" />
        <circle cx="14.8" cy="17.2" r="1.1" fill="#8C6434" />
        <circle cx="20.5" cy="19.8" r="0.9" fill="#8C6434" />
      </svg>
    );
  }
  if (cropId === 'tomato') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="17.5" r="9.2" fill="#DE3C2C" stroke="#8C1E14" strokeWidth="1.5" />
        <ellipse cx="12.5" cy="14.5" rx="2.4" ry="1.6" transform="rotate(-25 12.5 14.5)" fill="#FF8C7A" opacity="0.7" />
        <path d="M16 9.5L13 6.5L15 10.5L10.5 10L14.5 12L12.5 15L16 12.8L19.5 15L17.5 12L21.5 10L17 10.5L19 6.5L16 9.5Z" fill="#46963A" stroke="#285E20" strokeWidth="1" strokeLinejoin="round" />
      </svg>
    );
  }
  if (cropId === 'soybean') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M7 22C7.5 15 13 8.5 23.5 6.5C25 12 22 20 14.5 24.5C11 26.5 6.8 25.5 7 22Z" fill="#83BA47" stroke="#3F6E20" strokeWidth="1.4" />
        <circle cx="12" cy="20.5" r="3" fill="#A9DB6A" stroke="#4D8028" strokeWidth="1.1" />
        <circle cx="16.8" cy="16.2" r="3" fill="#B5E376" stroke="#4D8028" strokeWidth="1.1" />
        <circle cx="20.8" cy="11.4" r="2.7" fill="#A9DB6A" stroke="#4D8028" strokeWidth="1.1" />
      </svg>
    );
  }
  if (cropId === 'pumpkin') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M15.2 10.5C15.2 7.5 17 6 19 6.2" stroke="#4B782C" strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="11.5" cy="18.5" rx="6.2" ry="7.8" fill="#DC6814" stroke="#8A3A08" strokeWidth="1.3" />
        <ellipse cx="20.5" cy="18.5" rx="6.2" ry="7.8" fill="#DC6814" stroke="#8A3A08" strokeWidth="1.3" />
        <ellipse cx="16" cy="18.5" rx="5.5" ry="8.2" fill="#F08024" stroke="#8A3A08" strokeWidth="1.4" />
      </svg>
    );
  }
  if (cropId === 'sugarcane') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 27L18 6M16.5 27L23.5 6" stroke="#538C30" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M11 27L18 6M16.5 27L23.5 6" stroke="#8ED160" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M11.6 22H14.5M13.5 16.5H16.4M15.5 11H18.4M17.2 22H20.1M19.1 16.5H22M21 11H23.8" stroke="#457526" strokeWidth="1.2" />
        <path d="M17.8 7C13 6 9.5 8 7.5 11M23.5 7C26.5 7.5 28 9.5 28.5 12" stroke="#4B8E33" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (cropId === 'sunflower') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V19" stroke="#4B8230" strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="12" cy="24" rx="4" ry="2" transform="rotate(-24 12 24)" fill="#5AA642" />
        <g fill="#F7C928" stroke="#B88208" strokeWidth="0.9">
          <ellipse cx="16" cy="6.5" rx="2.5" ry="4.5" />
          <ellipse cx="16" cy="20.5" rx="2.5" ry="4.5" />
          <ellipse cx="9" cy="13.5" rx="4.5" ry="2.5" />
          <ellipse cx="23" cy="13.5" rx="4.5" ry="2.5" />
          <ellipse cx="11" cy="8.5" rx="2.4" ry="4" transform="rotate(-45 11 8.5)" />
          <ellipse cx="21" cy="18.5" rx="2.4" ry="4" transform="rotate(-45 21 18.5)" />
          <ellipse cx="21" cy="8.5" rx="2.4" ry="4" transform="rotate(45 21 8.5)" />
          <ellipse cx="11" cy="18.5" rx="2.4" ry="4" transform="rotate(45 11 18.5)" />
        </g>
        <circle cx="16" cy="13.5" r="4.8" fill="#5C3B1A" stroke="#3B230C" strokeWidth="1.2" />
      </svg>
    );
  }
  if (cropId === 'cotton') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V20" stroke="#5E4F37" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M9 21C11 23 14 23 16 20C18 23 21 23 23 21" stroke="#6B583B" strokeWidth="2" strokeLinecap="round" />
        <circle cx="11.5" cy="16" r="5" fill="#F7F3EA" stroke="#ABA08D" strokeWidth="1.3" />
        <circle cx="20.5" cy="16" r="5" fill="#F7F3EA" stroke="#ABA08D" strokeWidth="1.3" />
        <circle cx="16" cy="11.2" r="5.6" fill="#FFFFFF" stroke="#ABA08D" strokeWidth="1.3" />
      </svg>
    );
  }
  if (cropId === 'blueberry') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 9C13 6 9 6 7 9.5C10.5 10.5 13.5 10 16 9Z" fill="#46913E" stroke="#285923" strokeWidth="1.1" />
        <path d="M16 9C19 6 23 6 25 9.5C21.5 10.5 18.5 10 16 9Z" fill="#57A64E" stroke="#285923" strokeWidth="1.1" />
        <circle cx="12.5" cy="18.5" r="5.8" fill="#4363C2" stroke="#223570" strokeWidth="1.4" />
        <circle cx="20.5" cy="19.5" r="5.2" fill="#3552A8" stroke="#1E2F63" strokeWidth="1.4" />
        <circle cx="16.5" cy="13.5" r="4.8" fill="#5272D1" stroke="#223570" strokeWidth="1.3" />
        <circle cx="11" cy="16.8" r="1.3" fill="#A8BFFF" />
        <circle cx="15.2" cy="12" r="1.1" fill="#A8BFFF" />
      </svg>
    );
  }
  if (cropId === 'lavender') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V12M11 27L13 15M21 27L19 15" stroke="#5B7E56" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="16" cy="8.5" rx="2.6" ry="5.2" fill="#9B68D4" stroke="#5A3387" strokeWidth="1.1" />
        <ellipse cx="11.2" cy="12.5" rx="2.3" ry="4.5" transform="rotate(-14 11.2 12.5)" fill="#AE7FE3" stroke="#5A3387" strokeWidth="1.1" />
        <ellipse cx="20.8" cy="12.5" rx="2.3" ry="4.5" transform="rotate(14 20.8 12.5)" fill="#AE7FE3" stroke="#5A3387" strokeWidth="1.1" />
      </svg>
    );
  }
  if (cropId === 'coffee') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="16.5" rx="8.5" ry="10.2" transform="rotate(-22 16 16.5)" fill="#7A452D" stroke="#3D1F12" strokeWidth="1.5" />
        <path d="M12.5 8.5C15.5 13 16.5 19.5 19.5 24.5" stroke="#3D1F12" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="12.5" cy="14" rx="1.6" ry="3.2" transform="rotate(-22 12.5 14)" fill="#A86B4C" opacity="0.65" />
      </svg>
    );
  }
  if (cropId === 'onion') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 10V4.5M14 9.5L11.5 5.5M18 9.5L20.5 5.5" stroke="#539642" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 9.5C10.5 11.5 7 15.5 7 20.5C7 24.8 11 27.5 16 27.5C21 27.5 25 24.8 25 20.5C25 15.5 21.5 11.5 16 9.5Z" fill="#B5659E" stroke="#6E305D" strokeWidth="1.4" />
        <path d="M12.5 13.5C10.5 16.5 10.5 21.5 12.5 25M19.5 13.5C21.5 16.5 21.5 21.5 19.5 25" stroke="#D994C5" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }
  if (cropId === 'garlic') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 9.5V4.5" stroke="#7A8A54" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M16 9C11 10.5 6.8 15 6.8 20.5C6.8 24.8 10.8 27 16 27C21.2 27 25.2 24.8 25.2 20.5C25.2 15 21 10.5 16 9Z" fill="#F7F1E3" stroke="#9C8F7A" strokeWidth="1.4" />
        <path d="M16 10V26.5M11.8 12.8C10.2 16.5 10.2 22 12.2 26M20.2 12.8C21.8 16.5 21.8 22 19.8 26" stroke="#C9BFA9" strokeWidth="1.2" />
      </svg>
    );
  }
  if (cropId === 'cabbage') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="17" r="10" fill="#5CA347" stroke="#2D5E20" strokeWidth="1.4" />
        <path d="M8.5 13C11.5 17 12.5 21 16 26.5M23.5 13C20.5 17 19.5 21 16 26.5" stroke="#85C76B" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="16" cy="16" r="5.8" fill="#8CD16F" stroke="#3F7A2E" strokeWidth="1.2" />
        <path d="M13 15.5C14.5 13.5 17.5 13.5 19 16" stroke="#C8F0AE" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (cropId === 'watermelon') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="17.5" rx="11.2" ry="8.8" fill="#3B823D" stroke="#1E4A20" strokeWidth="1.5" />
        <path d="M9.5 10.2C11.2 15 11.2 20 9.5 24.8M16 9V26M22.5 10.2C20.8 15 20.8 20 22.5 24.8" stroke="#6EC25D" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M16 8.5C16.8 6 19 5.5 20.5 6.5" stroke="#4D782E" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (cropId === 'pineapple') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 11L11.5 4L14.5 9.5L16 3L17.5 9.5L20.5 4L16 11Z" fill="#46963D" stroke="#24591E" strokeWidth="1.1" strokeLinejoin="round" />
        <ellipse cx="16" cy="19.5" rx="7.6" ry="8.4" fill="#E8A92B" stroke="#8C5D0A" strokeWidth="1.4" />
        <path d="M10.2 15.5L21.8 23.5M21.8 15.5L10.2 23.5M12 12.8L20 26.2M20 12.8L12 26.2" stroke="#AD740E" strokeWidth="1.1" opacity="0.7" />
      </svg>
    );
  }
  if (cropId === 'grape') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 8.5C16.2 6 18 4.8 20.2 5" stroke="#593B1F" strokeWidth="2" strokeLinecap="round" />
        <path d="M15.5 8.5C12.5 5.5 9 6 8.5 8.5C11 9.5 13.5 9.5 15.5 8.5Z" fill="#5AA642" stroke="#2B5E1E" strokeWidth="1.1" />
        <circle cx="12" cy="13.5" r="3.6" fill="#7D41A8" stroke="#451B66" strokeWidth="1.2" />
        <circle cx="20" cy="13.5" r="3.6" fill="#6E3596" stroke="#451B66" strokeWidth="1.2" />
        <circle cx="16" cy="15.5" r="3.6" fill="#8C4EBA" stroke="#451B66" strokeWidth="1.2" />
        <circle cx="13" cy="20" r="3.5" fill="#7D41A8" stroke="#451B66" strokeWidth="1.2" />
        <circle cx="19" cy="20" r="3.5" fill="#6E3596" stroke="#451B66" strokeWidth="1.2" />
        <circle cx="16" cy="24.5" r="3.4" fill="#8C4EBA" stroke="#451B66" strokeWidth="1.2" />
      </svg>
    );
  }
  if (cropId === 'chili') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M19.5 9.5C21 6.5 23.2 5.5 25 6" stroke="#3F7A2E" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M19.2 9.5C15.5 11.5 11.5 15.8 9.2 21.5C7.6 25.2 6.8 27 8 27.2C11 27.5 16.5 24 20.5 18.2C23 14.5 22.8 10.5 19.2 9.5Z" fill="#D92D20" stroke="#7A150E" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M17.2 13.5C15 15.8 12.8 19 11.8 22" stroke="#FF8A75" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }
  if (cropId === 'mint') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V12" stroke="#2D784E" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M16 14C10.5 11.5 6.5 13 6.5 17.5C10.5 19 13.8 17.5 16 14Z" fill="#46B87A" stroke="#1E5E3B" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M16 14C21.5 11.5 25.5 13 25.5 17.5C21.5 19 18.2 17.5 16 14Z" fill="#5ED191" stroke="#1E5E3B" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M16 12C12.5 7 13.5 4.2 16 4.2C18.5 4.2 19.5 7 16 12Z" fill="#6EE0A0" stroke="#1E5E3B" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    );
  }
  if (cropId === 'radish') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 12C13 7 9.5 6 8.5 9C11 10.5 13 11.5 16 12Z" fill="#4FA846" stroke="#296324" strokeWidth="1.2" />
        <path d="M16 12C19 7 22.5 6 23.5 9C21 10.5 19 11.5 16 12Z" fill="#63BD59" stroke="#296324" strokeWidth="1.2" />
        <path d="M16 28C15 24 9.5 21 9.5 16.5C9.5 12.8 12.4 11 16 11C19.6 11 22.5 12.8 22.5 16.5C22.5 21 17 24 16 28Z" fill="#D93664" stroke="#7A1834" strokeWidth="1.4" />
        <path d="M11.5 19.5C13 21.8 15 22.8 16 25.5C17 22.8 19 21.8 20.5 19.5C18.5 20.6 13.5 20.6 11.5 19.5Z" fill="#FFF7F9" />
      </svg>
    );
  }
  if (cropId === 'spinach') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 27V18" stroke="#2D6E33" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="11.5" cy="17" rx="5.5" ry="7.8" transform="rotate(-24 11.5 17)" fill="#2F8038" stroke="#194A1E" strokeWidth="1.3" />
        <ellipse cx="20.5" cy="17" rx="5.5" ry="7.8" transform="rotate(24 20.5 17)" fill="#3F9948" stroke="#194A1E" strokeWidth="1.3" />
        <ellipse cx="16" cy="13" rx="5.8" ry="8" fill="#4EB057" stroke="#194A1E" strokeWidth="1.3" />
        <path d="M16 19V7" stroke="#9EE0A4" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (cropId === 'sweet_peas') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M6.5 21C7.5 13 13 8 25.5 6.5C25 14 20.5 23 11.5 25.5C8 26.5 6 24.5 6.5 21Z" fill="#5CB043" stroke="#2D611F" strokeWidth="1.4" />
        <circle cx="11.5" cy="20.5" r="3" fill="#9EE067" stroke="#3F7828" strokeWidth="1.1" />
        <circle cx="16.2" cy="16.2" r="3.1" fill="#A9EA72" stroke="#3F7828" strokeWidth="1.1" />
        <circle cx="20.8" cy="11.8" r="2.7" fill="#9EE067" stroke="#3F7828" strokeWidth="1.1" />
      </svg>
    );
  }
  if (cropId === 'broccoli') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M13 17H19L20.5 27H11.5L13 17Z" fill="#8CC46A" stroke="#42692C" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="10.5" cy="14" r="5.5" fill="#2E7D32" stroke="#18471B" strokeWidth="1.3" />
        <circle cx="21.5" cy="14" r="5.5" fill="#2E7D32" stroke="#18471B" strokeWidth="1.3" />
        <circle cx="16" cy="10.5" r="6.5" fill="#43A047" stroke="#18471B" strokeWidth="1.3" />
      </svg>
    );
  }
  if (cropId === 'zucchini') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M23.5 7.5C24.5 6 26 5.5 27 6.5" stroke="#5A7A32" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M23.5 7.5C19 9 11 15 6.8 21.5C5.2 24 8.2 27.2 11 25.5C17.5 21.2 23.5 13 24.5 8.5Z" fill="#3B8242" stroke="#1B4720" strokeWidth="1.4" />
        <path d="M19 12L11.5 21.5" stroke="#68B86E" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }
  if (cropId === 'bell_pepper') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M15.5 10C15.5 7 17.5 5.5 19.5 6" stroke="#3F7A2E" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="11.5" cy="18.2" rx="5" ry="7.8" fill="#E39B1E" stroke="#8C5408" strokeWidth="1.3" />
        <ellipse cx="20.5" cy="18.2" rx="5" ry="7.8" fill="#E39B1E" stroke="#8C5408" strokeWidth="1.3" />
        <ellipse cx="16" cy="18.5" rx="5.2" ry="8.2" fill="#F5BC2E" stroke="#8C5408" strokeWidth="1.4" />
      </svg>
    );
  }
  if (cropId === 'oats') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V9M16 14L10.5 19M16 12L21.5 17M16 10L11 12M16 9L21 11" stroke="#B59142" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="9.8" cy="20" rx="2" ry="3.2" transform="rotate(18 9.8 20)" fill="#E3C476" stroke="#85651F" strokeWidth="1" />
        <ellipse cx="22.2" cy="18" rx="2" ry="3.2" transform="rotate(-18 22.2 18)" fill="#EDD085" stroke="#85651F" strokeWidth="1" />
        <ellipse cx="10.8" cy="13" rx="1.9" ry="3" transform="rotate(24 10.8 13)" fill="#EDD085" stroke="#85651F" strokeWidth="1" />
        <ellipse cx="21.2" cy="12" rx="1.9" ry="3" transform="rotate(-24 21.2 12)" fill="#E3C476" stroke="#85651F" strokeWidth="1" />
        <ellipse cx="16" cy="6.8" rx="2" ry="3.2" fill="#F2D894" stroke="#85651F" strokeWidth="1" />
      </svg>
    );
  }
  if (cropId === 'eggplant') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M19 9.5C19.5 6.5 22 5.5 23.5 6.5" stroke="#3F7A2E" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M19.5 9C14 9 7.5 14 7.2 21.5C7 25.5 11.2 27.5 15.8 26.2C21.5 24.5 25 18.2 24.5 13C24.2 10.5 22 9 19.5 9Z" fill="#5D2E7E" stroke="#301245" strokeWidth="1.5" />
        <path d="M16 9.5L19 13L22.5 9.5L24.2 12.5L20 14L17 11.5L16 9.5Z" fill="#4B963B" stroke="#28591E" strokeWidth="1" strokeLinejoin="round" />
        <ellipse cx="12.5" cy="18" rx="2" ry="3.8" transform="rotate(28 12.5 18)" fill="#9E68C7" opacity="0.55" />
      </svg>
    );
  }
  if (cropId === 'hops') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 5V9" stroke="#537A2C" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="16" cy="18" rx="7.5" ry="9.5" fill="#77B844" stroke="#345E18" strokeWidth="1.4" />
        <path d="M10.5 15L16 18L21.5 15M10 20L16 23L22 20M12.5 11L16 13.5L19.5 11" stroke="#B7E884" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (cropId === 'vanilla_orchid') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 6L19.2 13L26.5 13.8L20.5 18.5L22.5 26L16 21.8L9.5 26L11.5 18.5L5.5 13.8L12.8 13L16 6Z" fill="#FAF0CF" stroke="#9C8454" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="16" cy="16.2" r="3.6" fill="#E3AE36" stroke="#8C6214" strokeWidth="1.1" />
        <circle cx="16" cy="16.2" r="1.4" fill="#6B3D1A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M16 10C10.5 10 7.2 13 8 18C8.8 23.2 13.4 27.5 16 27.5C18.6 27.5 23.2 23.2 24 18C24.8 13 21.5 10 16 10Z" fill="#DE3747" stroke="#8E1C28" strokeWidth="1.4" />
      <path d="M11 10.5L16 13L21 10.5L19.5 6.8L16 8.5L12.5 6.8L11 10.5Z" fill="#4CA645" stroke="#2B6627" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="13" cy="16" r="1.1" fill="#FDE084" />
      <circle cx="19" cy="16" r="1.1" fill="#FDE084" />
      <circle cx="16" cy="19.5" r="1.1" fill="#FDE084" />
      <circle cx="13.5" cy="22.5" r="1" fill="#FDE084" />
      <circle cx="18.5" cy="22.5" r="1" fill="#FDE084" />
    </svg>
  );
}

export function CoinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#F2BE35" stroke="#9A6A09" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="6.2" fill="#FBD86B" stroke="#C58E17" strokeWidth="1.2" />
      <path d="M12 8.2V15.8M9.8 10.3C9.8 9.2 10.8 8.6 12 8.6C13.2 8.6 14.2 9.2 14.2 10.2C14.2 11.3 13 11.7 12 12C11 12.3 9.8 12.7 9.8 13.8C9.8 14.8 10.8 15.4 12 15.4C13.2 15.4 14.2 14.8 14.2 13.7" stroke="#9A6A09" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function GemIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M7.5 4.5H16.5L21 9.8L12 20.5L3 9.8L7.5 4.5Z" fill="#3AB3E0" stroke="#186080" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7.5 4.5L12 9.8L16.5 4.5" stroke="#9CE5FF" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M3 9.8H21" stroke="#1E7BA3" strokeWidth="1.3" />
      <path d="M12 9.8L12 20.5" stroke="#7ED8F7" strokeWidth="1.3" />
    </svg>
  );
}

export function GoogleGIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M12 5.04c1.73 0 3.28.6 4.51 1.77l3.38-3.38C17.85 1.54 15.18.5 12 .5 7.31.5 3.26 3.19 1.28 7.1l3.94 3.06C6.16 7.22 8.84 5.04 12 5.04z" />
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.74-2.4 3.58l3.7 2.87c2.16-1.99 3.72-4.92 3.72-8.69z" />
      <path fill="#FBBC05" d="M5.22 14.84c-.24-.71-.37-1.47-.37-2.25s.13-1.54.37-2.25L1.28 7.28C.47 8.89 0 10.69 0 12.59s.47 3.7 1.28 5.31l3.94-3.06z" />
      <path fill="#34A853" d="M12 23.5c3.24 0 5.96-1.07 7.95-2.9l-3.7-2.87c-1.07.72-2.45 1.15-4.25 1.15-3.16 0-5.84-2.18-6.78-5.12L1.28 16.82C3.26 20.73 7.31 23.5 12 23.5z" />
    </svg>
  );
}

export function SunmeadowLogo() {
  return (
    <svg viewBox="0 0 320 82" className="w-full max-w-[276px] h-auto mx-auto" role="img" aria-label="Sunmeadow Farm">
      {/* Warm rising sun behind barn roof */}
      <circle cx="160" cy="30" r="19" fill="#F8C84A" opacity="0.92" />
      <path d="M132 36L160 17L188 36" stroke="#B93B2F" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M140 36V44H180V36" fill="#B93B2F" />
      <path d="M155 44V35H165V44" fill="#FFF8E8" />
      <path d="M118 42C136 37 184 37 202 42" stroke="#62A343" strokeWidth="4" strokeLinecap="round" />
      <text
        x="160"
        y="66"
        textAnchor="middle"
        fill="#3B291B"
        style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: '30px', fontWeight: 700, letterSpacing: '-0.02em' }}
      >
        Sunmeadow Farm
      </text>
    </svg>
  );
}

export function AnimalIcon({ type, className = 'w-6 h-6' }: { type: AnimalType; className?: string }) {
  if (type === 'chicken') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        {/* Legs */}
        <path d="M13 24V28M19 24V28M11.5 28H14.5M17.5 28H20.5" stroke="#D98A1C" strokeWidth="1.8" strokeLinecap="round" />
        {/* Red comb */}
        <path d="M14 9.5C13.6 6.8 15.6 5.6 16.8 7C17.6 5.2 20 6 19.6 8.6" fill="#D93B32" stroke="#8C1E18" strokeWidth="1.1" strokeLinejoin="round" />
        {/* Body */}
        <ellipse cx="15.5" cy="18.5" rx="7.5" ry="6.2" fill="#FFF9EC" stroke="#8B7455" strokeWidth="1.4" />
        {/* Tail feathers */}
        <path d="M8.8 16.5L5.2 13.5L6.5 19" fill="#FFF3D9" stroke="#8B7455" strokeWidth="1.3" strokeLinejoin="round" />
        {/* Head */}
        <circle cx="17.8" cy="12" r="4.6" fill="#FFFDF7" stroke="#8B7455" strokeWidth="1.4" />
        {/* Wing */}
        <path d="M11.5 17.5C12.5 20.5 15.8 21.5 18 19.6" stroke="#CBB592" strokeWidth="1.4" strokeLinecap="round" />
        {/* Beak */}
        <path d="M21.8 11.4L25.6 12.6L21.8 14" fill="#F2AE2E" stroke="#9C6509" strokeWidth="1.1" strokeLinejoin="round" />
        {/* Wattle */}
        <circle cx="21.4" cy="14.9" r="1.2" fill="#D93B32" />
        {/* Eye */}
        <circle cx="19.2" cy="11.4" r="1.1" fill="#2E2219" />
      </svg>
    );
  }
  if (type === 'duck') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="15" cy="19.5" rx="8.2" ry="5.6" fill="#FAF6EA" stroke="#8B7455" strokeWidth="1.4" />
        <path d="M8.5 17.5L5.2 14L6.8 20" fill="#EAE2D0" stroke="#8B7455" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="19.5" cy="12" r="5" fill="#2B7D56" stroke="#184D34" strokeWidth="1.4" />
        <path d="M23.5 11.8H28C28 13.8 26.2 14.5 23.5 14.2Z" fill="#F08C24" stroke="#9C4E08" strokeWidth="1.1" strokeLinejoin="round" />
        <circle cx="21" cy="11.2" r="1.1" fill="#1F1914" />
      </svg>
    );
  }
  if (type === 'beehive') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M8.5 27V24M23.5 27V24" stroke="#754D23" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="6.5" y="10" width="19" height="14.5" rx="1.6" fill="#E6B661" stroke="#8A5E29" strokeWidth="1.4" />
        <line x1="6.5" y1="17" x2="25.5" y2="17" stroke="#8A5E29" strokeWidth="1.4" />
        <rect x="12" y="20.5" width="8" height="2.4" rx="1" fill="#3D2614" />
        <path d="M4.5 10.5L16 6L27.5 10.5H4.5Z" fill="#D99B29" stroke="#7D5212" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="24" cy="7.5" r="2.2" fill="#F7C52A" stroke="#221A14" strokeWidth="1" />
      </svg>
    );
  }
  if (type === 'pig') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        {/* Ears */}
        <path d="M9.5 12L7.5 6.8L13 9.2Z" fill="#F29EB0" stroke="#9E4B60" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M22.5 12L24.5 6.8L19 9.2Z" fill="#F29EB0" stroke="#9E4B60" strokeWidth="1.3" strokeLinejoin="round" />
        {/* Feet */}
        <rect x="10.5" y="23.5" width="3.2" height="4" rx="1.2" fill="#E3899D" stroke="#9E4B60" strokeWidth="1.2" />
        <rect x="18.3" y="23.5" width="3.2" height="4" rx="1.2" fill="#E3899D" stroke="#9E4B60" strokeWidth="1.2" />
        {/* Head / Body */}
        <ellipse cx="16" cy="17.2" rx="9.2" ry="7.8" fill="#F8B4C2" stroke="#9E4B60" strokeWidth="1.4" />
        {/* Eyes */}
        <circle cx="12.2" cy="14.6" r="1.15" fill="#2E2219" />
        <circle cx="19.8" cy="14.6" r="1.15" fill="#2E2219" />
        {/* Snout */}
        <ellipse cx="16" cy="18.8" rx="4.4" ry="3.1" fill="#F08FA4" stroke="#9E4B60" strokeWidth="1.3" />
        <circle cx="14.5" cy="18.8" r="0.85" fill="#7B3044" />
        <circle cx="17.5" cy="18.8" r="0.85" fill="#7B3044" />
      </svg>
    );
  }
  if (type === 'sheep') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        {/* Legs */}
        <rect x="11" y="23" width="2.8" height="4.8" rx="1" fill="#4A3E36" />
        <rect x="18.2" y="23" width="2.8" height="4.8" rx="1" fill="#4A3E36" />
        {/* Fluffy wool cloud */}
        <circle cx="11" cy="16.5" r="5" fill="#FAF4E6" stroke="#9E8F74" strokeWidth="1.3" />
        <circle cx="21" cy="16.5" r="5" fill="#FAF4E6" stroke="#9E8F74" strokeWidth="1.3" />
        <circle cx="13.5" cy="11.5" r="4.8" fill="#FFFDF7" stroke="#9E8F74" strokeWidth="1.3" />
        <circle cx="18.5" cy="11.5" r="4.8" fill="#FFFDF7" stroke="#9E8F74" strokeWidth="1.3" />
        <circle cx="16" cy="17.5" r="6.4" fill="#FFFBF2" stroke="#9E8F74" strokeWidth="1.2" />
        {/* Ears */}
        <ellipse cx="10" cy="14.2" rx="2.8" ry="1.4" transform="rotate(-18 10 14.2)" fill="#4A3E36" />
        <ellipse cx="22" cy="14.2" rx="2.8" ry="1.4" transform="rotate(18 22 14.2)" fill="#4A3E36" />
        {/* Face */}
        <ellipse cx="16" cy="16.4" rx="4.4" ry="4.9" fill="#52443B" stroke="#2F2620" strokeWidth="1.2" />
        {/* Eyes */}
        <circle cx="14.3" cy="15.3" r="0.95" fill="#FFFDF5" />
        <circle cx="17.7" cy="15.3" r="0.95" fill="#FFFDF5" />
        {/* Wool tuft on forehead */}
        <circle cx="16" cy="11.6" r="2.6" fill="#FFFDF7" stroke="#9E8F74" strokeWidth="1" />
      </svg>
    );
  }
  if (type === 'goat') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M12.5 10C10.5 6.5 9.5 5 8.5 6.5" stroke="#5C4A38" strokeWidth="2" strokeLinecap="round" />
        <path d="M19.5 10C21.5 6.5 22.5 5 23.5 6.5" stroke="#5C4A38" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="16" cy="17.5" rx="6.8" ry="8" fill="#E3D7C3" stroke="#7D6852" strokeWidth="1.4" />
        <path d="M14.2 25L16 28.5L17.8 25" fill="#8F775F" />
        <circle cx="13" cy="16" r="1.15" fill="#231B16" />
        <circle cx="19" cy="16" r="1.15" fill="#231B16" />
        <ellipse cx="16" cy="21" rx="2.6" ry="1.8" fill="#C4AD92" />
      </svg>
    );
  }
  if (type === 'alpaca') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="12.8" y="14" width="6.4" height="14" rx="2.8" fill="#D9A875" stroke="#855C34" strokeWidth="1.3" />
        <ellipse cx="12" cy="7.5" rx="1.6" ry="3.4" transform="rotate(-12 12 7.5)" fill="#D9A875" stroke="#855C34" strokeWidth="1.1" />
        <ellipse cx="20" cy="7.5" rx="1.6" ry="3.4" transform="rotate(12 20 7.5)" fill="#D9A875" stroke="#855C34" strokeWidth="1.1" />
        <circle cx="16" cy="12.5" r="5.5" fill="#FAF0DC" stroke="#855C34" strokeWidth="1.4" />
        <circle cx="14" cy="12" r="1" fill="#231B16" />
        <circle cx="18" cy="12" r="1" fill="#231B16" />
        <ellipse cx="16" cy="14.6" rx="2.4" ry="1.5" fill="#70533C" />
      </svg>
    );
  }
  if (type === 'horse') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 7.5L13 4.5L15 8M17 8L19 4.5L21 7.5" fill="#8F4B28" stroke="#4D2612" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M10.5 11C10.5 8 13 6.8 16 6.8C19 6.8 21.5 8 21.5 11L20.5 23.5C20.5 26 18.5 27.5 16 27.5C13.5 27.5 11.5 26 11.5 23.5L10.5 11Z" fill="#9A542E" stroke="#4D2612" strokeWidth="1.4" />
        <path d="M16 7.5V19.5" stroke="#FAF6EA" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="12.8" cy="14.5" r="1.15" fill="#1F1712" />
        <circle cx="19.2" cy="14.5" r="1.15" fill="#1F1712" />
        <circle cx="14" cy="23.5" r="0.95" fill="#3B2214" />
        <circle cx="18" cy="23.5" r="0.95" fill="#3B2214" />
      </svg>
    );
  }
  if (type === 'rabbit') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="12.2" cy="9.2" rx="2.3" ry="5.8" transform="rotate(-10 12.2 9.2)" fill="#F9F4EA" stroke="#8C7E6A" strokeWidth="1.3" />
        <ellipse cx="19.8" cy="9.2" rx="2.3" ry="5.8" transform="rotate(10 19.8 9.2)" fill="#F9F4EA" stroke="#8C7E6A" strokeWidth="1.3" />
        <ellipse cx="12.2" cy="9.2" rx="1" ry="3.6" transform="rotate(-10 12.2 9.2)" fill="#F0B6C2" />
        <ellipse cx="19.8" cy="9.2" rx="1" ry="3.6" transform="rotate(10 19.8 9.2)" fill="#F0B6C2" />
        <circle cx="16" cy="19.5" r="7.8" fill="#FFFDF8" stroke="#8C7E6A" strokeWidth="1.4" />
        <circle cx="13.2" cy="18" r="1.1" fill="#2A2018" />
        <circle cx="18.8" cy="18" r="1.1" fill="#2A2018" />
        <ellipse cx="16" cy="20.6" rx="1.6" ry="1.1" fill="#ED95A8" />
      </svg>
    );
  }
  if (type === 'turkey') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5 20C5 11.5 10 7.5 16 7.5C22 7.5 27 11.5 27 20Z" fill="#9E5228" stroke="#4D2410" strokeWidth="1.4" />
        <path d="M8.5 19.5C8.5 13 11.8 10 16 10C20.2 10 23.5 13 23.5 19.5Z" fill="#D98A36" />
        <ellipse cx="16" cy="21" rx="6.2" ry="5.5" fill="#5E402E" stroke="#2E1C12" strokeWidth="1.4" />
        <circle cx="16" cy="14" r="4" fill="#B53830" stroke="#6E1B16" strokeWidth="1.2" />
        <path d="M16 15.2L19.5 16.5L16 17.6Z" fill="#F2AE2E" />
        <circle cx="17.2" cy="13.2" r="0.95" fill="#1F1712" />
      </svg>
    );
  }
  if (type === 'ostrich') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 11V24" stroke="#E8C7AE" strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="16" cy="23.5" rx="7.5" ry="4.8" fill="#3B3632" stroke="#1E1A18" strokeWidth="1.4" />
        <ellipse cx="16" cy="22.5" rx="5" ry="2.6" fill="#FAF6EE" />
        <circle cx="16" cy="9.5" r="4" fill="#F0CEB6" stroke="#8C6750" strokeWidth="1.3" />
        <path d="M19.2 9.2L24.5 10.6L19.2 12Z" fill="#E89A32" stroke="#8C520C" strokeWidth="1.1" strokeLinejoin="round" />
        <circle cx="17.2" cy="8.8" r="1" fill="#1F1712" />
      </svg>
    );
  }
  if (type === 'buffalo') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M9.5 11.5C5.2 9.5 4.2 5.8 7 4.2" stroke="#362F2B" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M22.5 11.5C26.8 9.5 27.8 5.8 25 4.2" stroke="#362F2B" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="8.5" y="10" width="15" height="15" rx="6.2" fill="#474240" stroke="#24201E" strokeWidth="1.4" />
        <circle cx="12.5" cy="16" r="1.2" fill="#FFF8E8" />
        <circle cx="19.5" cy="16" r="1.2" fill="#FFF8E8" />
        <rect x="10.2" y="19.2" width="11.6" height="6.2" rx="3" fill="#2F2B29" />
        <circle cx="13.8" cy="22.3" r="1" fill="#7D726E" />
        <circle cx="18.2" cy="22.3" r="1" fill="#7D726E" />
      </svg>
    );
  }
  if (type === 'donkey') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="10.5" cy="8.5" rx="2.1" ry="6" transform="rotate(-14 10.5 8.5)" fill="#8C8B88" stroke="#474644" strokeWidth="1.2" />
        <ellipse cx="21.5" cy="8.5" rx="2.1" ry="6" transform="rotate(14 21.5 8.5)" fill="#8C8B88" stroke="#474644" strokeWidth="1.2" />
        <rect x="9.5" y="11" width="13" height="15.5" rx="5.5" fill="#9E9D99" stroke="#474644" strokeWidth="1.4" />
        <rect x="10.5" y="19" width="11" height="6.5" rx="3" fill="#E3DFD8" />
        <circle cx="13" cy="15.5" r="1.15" fill="#242220" />
        <circle cx="19" cy="15.5" r="1.15" fill="#242220" />
        <circle cx="14" cy="22" r="0.9" fill="#474644" />
        <circle cx="18" cy="22" r="0.9" fill="#474644" />
      </svg>
    );
  }
  if (type === 'llama') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="12" y="14" width="8" height="14" rx="3.2" fill="#E8DCC4" stroke="#8C7A5C" strokeWidth="1.3" />
        <path d="M11.5 10L9.5 4.5L14 8.5M20.5 10L22.5 4.5L18 8.5" fill="#E8DCC4" stroke="#8C7A5C" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="16" cy="12.5" r="5.6" fill="#FAF2E4" stroke="#8C7A5C" strokeWidth="1.3" />
        <rect x="10" y="21" width="12" height="3.2" rx="1" fill="#C94B3B" />
        <circle cx="13.8" cy="12" r="1" fill="#261F18" />
        <circle cx="18.2" cy="12" r="1" fill="#261F18" />
        <ellipse cx="16" cy="14.5" rx="2.4" ry="1.4" fill="#6B5642" />
      </svg>
    );
  }
  if (type === 'peacock') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M4.5 21C4.5 10 9.5 5 16 5C22.5 5 27.5 10 27.5 21Z" fill="#2D9668" stroke="#145236" strokeWidth="1.3" />
        <circle cx="9.5" cy="12" r="1.8" fill="#3B82F6" stroke="#F7D147" strokeWidth="1" />
        <circle cx="16" cy="9" r="2" fill="#3B82F6" stroke="#F7D147" strokeWidth="1" />
        <circle cx="22.5" cy="12" r="1.8" fill="#3B82F6" stroke="#F7D147" strokeWidth="1" />
        <ellipse cx="16" cy="21" rx="5.2" ry="6" fill="#1D5B9C" stroke="#0E2F54" strokeWidth="1.3" />
        <circle cx="16" cy="14.2" r="3.6" fill="#226EC2" stroke="#0E2F54" strokeWidth="1.2" />
        <path d="M18.8 14L22.5 15L18.8 16Z" fill="#F2AE2E" />
      </svg>
    );
  }
  if (type === 'reindeer') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M12 10L7.5 4M9.5 6.5L11.5 4M20 10L24.5 4M22.5 6.5L20.5 4" stroke="#5E4026" strokeWidth="2.1" strokeLinecap="round" />
        <ellipse cx="16" cy="17.8" rx="6.6" ry="7.8" fill="#9E6E46" stroke="#573920" strokeWidth="1.4" />
        <circle cx="13" cy="15.8" r="1.15" fill="#241911" />
        <circle cx="19" cy="15.8" r="1.15" fill="#241911" />
        <circle cx="16" cy="21.2" r="2.6" fill="#D93829" stroke="#7A1A10" strokeWidth="1.1" />
      </svg>
    );
  }
  if (type === 'goose') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="14.5" cy="20" rx="8.2" ry="5.5" fill="#FFFDF7" stroke="#9C8F7C" strokeWidth="1.4" />
        <rect x="16.5" y="9" width="4.4" height="10" rx="2.2" fill="#FFFDF7" stroke="#9C8F7C" strokeWidth="1.2" />
        <circle cx="19" cy="9" r="4.2" fill="#FFFDF7" stroke="#9C8F7C" strokeWidth="1.3" />
        <path d="M22.8 8.4L27.6 9.8L22.8 11.2Z" fill="#ED8924" stroke="#944B08" strokeWidth="1.1" strokeLinejoin="round" />
        <circle cx="20.2" cy="8.2" r="0.95" fill="#1F1712" />
      </svg>
    );
  }
  if (type === 'yak') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M9.5 11.5C6.5 9 6 5.5 8.5 4.2M22.5 11.5C25.5 9 26 5.5 23.5 4.2" stroke="#E3D7BE" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="7.5" y="10" width="17" height="15.5" rx="6.5" fill="#4E3829" stroke="#2B1C12" strokeWidth="1.4" />
        <path d="M9 14C12 12 20 12 23 14" stroke="#75553E" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="12.5" cy="17" r="1.2" fill="#FFF8E8" />
        <circle cx="19.5" cy="17" r="1.2" fill="#FFF8E8" />
        <ellipse cx="16" cy="21.5" rx="4.2" ry="2.6" fill="#2E2017" />
      </svg>
    );
  }
  if (type === 'emu') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="14.2" y="10" width="3.6" height="11" rx="1.6" fill="#7D7368" />
        <ellipse cx="16" cy="23.2" rx="7.6" ry="5.4" fill="#594F45" stroke="#2E2822" strokeWidth="1.4" />
        <circle cx="16" cy="9.2" r="4" fill="#6B6056" stroke="#2E2822" strokeWidth="1.3" />
        <path d="M19.2 8.8L24.5 10.2L19.2 11.6Z" fill="#403B36" />
        <circle cx="17.2" cy="8.4" r="1.1" fill="#F2AE2E" />
      </svg>
    );
  }
  if (type === 'deer') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M12.5 10L9.5 4.2M20 10L22.5 4.2" stroke="#D9C5A3" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="9.2" cy="12" rx="3" ry="1.5" transform="rotate(-22 9.2 12)" fill="#B57E48" stroke="#6E4620" strokeWidth="1.1" />
        <ellipse cx="22.8" cy="12" rx="3" ry="1.5" transform="rotate(22 22.8 12)" fill="#B57E48" stroke="#6E4620" strokeWidth="1.1" />
        <ellipse cx="16" cy="17.8" rx="6.5" ry="7.6" fill="#C48952" stroke="#6E4620" strokeWidth="1.4" />
        <circle cx="13" cy="15.5" r="1.15" fill="#211810" />
        <circle cx="19" cy="15.5" r="1.15" fill="#211810" />
        <circle cx="16" cy="21" r="2" fill="#3B2A1C" />
      </svg>
    );
  }
  if (type === 'fox') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M9.5 12L7 4.5L14 9.5M22.5 12L25 4.5L18 9.5" fill="#E36A22" stroke="#853508" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M6.5 16.5C6.5 11.5 10.5 9.5 16 9.5C21.5 9.5 25.5 11.5 25.5 16.5L16 26.5L6.5 16.5Z" fill="#EB7628" stroke="#853508" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6.5 16.5L13 18.5L16 26.5L19 18.5L25.5 16.5L16 26.5Z" fill="#FFFDF7" />
        <circle cx="12.5" cy="15" r="1.15" fill="#211610" />
        <circle cx="19.5" cy="15" r="1.15" fill="#211610" />
        <circle cx="16" cy="24.2" r="1.9" fill="#2E2622" />
      </svg>
    );
  }
  if (type === 'koi') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M7 16L3 10.5V21.5L7 16Z" fill="#F27229" stroke="#993D08" strokeWidth="1.2" strokeLinejoin="round" />
        <ellipse cx="17" cy="16" rx="10.5" ry="6.4" fill="#FFFDF7" stroke="#B5895A" strokeWidth="1.4" />
        <circle cx="13.5" cy="14" r="3.4" fill="#F26629" />
        <circle cx="21" cy="16.5" r="2.8" fill="#EB4428" />
        <circle cx="24" cy="14.2" r="1.1" fill="#1F1712" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Horns */}
      <path d="M10.5 10.5C8.5 8.5 8.4 6.5 9.6 5.8C10.5 7 11.4 8.2 12.2 9.2" fill="#E8D7B2" stroke="#8C764D" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M21.5 10.5C23.5 8.5 23.6 6.5 22.4 5.8C21.5 7 20.6 8.2 19.8 9.2" fill="#E8D7B2" stroke="#8C764D" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Ears */}
      <ellipse cx="7.4" cy="12.5" rx="3.2" ry="1.7" transform="rotate(-15 7.4 12.5)" fill="#FFFDF7" stroke="#6B5B4A" strokeWidth="1.2" />
      <ellipse cx="24.6" cy="12.5" rx="3.2" ry="1.7" transform="rotate(15 24.6 12.5)" fill="#FFFDF7" stroke="#6B5B4A" strokeWidth="1.2" />
      {/* Head */}
      <rect x="8.8" y="9.2" width="14.4" height="14.8" rx="6.2" fill="#FFFDF7" stroke="#6B5B4A" strokeWidth="1.4" />
      {/* Cow spots */}
      <path d="M11 10.4C14 10.2 15.6 13.5 13.4 15.2C11.4 16.8 9.2 14.2 9.4 12.2" fill="#3B322C" />
      <circle cx="20.2" cy="12.6" r="1.9" fill="#3B322C" />
      {/* Eyes */}
      <circle cx="12.6" cy="16.2" r="1.15" fill="#231B16" />
      <circle cx="19.4" cy="16.2" r="1.15" fill="#231B16" />
      {/* Pink muzzle */}
      <rect x="10.2" y="18.6" width="11.6" height="6.8" rx="3.4" fill="#F2B8C1" stroke="#9C5E6A" strokeWidth="1.3" />
      <circle cx="13.8" cy="22" r="0.95" fill="#6E3945" />
      <circle cx="18.2" cy="22" r="0.95" fill="#6E3945" />
    </svg>
  );
}

export function ProductIcon({ productId, className = 'w-6 h-6' }: { productId: AnimalProductId; className?: string }) {
  if (productId === 'eggs') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        {/* Back egg */}
        <path d="M20.5 9C17.2 9 15 13.8 15 18.2C15 22 17.4 24.4 20.5 24.4C23.6 24.4 26 22 26 18.2C26 13.8 23.8 9 20.5 9Z" fill="#F3E2C3" stroke="#9C7F54" strokeWidth="1.3" />
        {/* Front egg */}
        <path d="M12.5 11.2C8.8 11.2 6.2 16.5 6.2 21.2C6.2 25.4 8.9 28 12.5 28C16.1 28 18.8 25.4 18.8 21.2C18.8 16.5 16.2 11.2 12.5 11.2Z" fill="#FFFDF5" stroke="#9C7F54" strokeWidth="1.4" />
        <ellipse cx="10.4" cy="17.2" rx="1.4" ry="2.8" transform="rotate(14 10.4 17.2)" fill="#FFFFFF" opacity="0.9" />
      </svg>
    );
  }
  if (productId === 'truffles') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 7.5C10 7.5 6.2 11.4 6.2 16.8C6.2 21.8 10.2 25.5 16.4 25.5C22.4 25.5 26 21.6 25.8 16.2C25.6 10.8 21.8 7.5 16 7.5Z" fill="#5D4230" stroke="#332014" strokeWidth="1.5" />
        {/* Rustic truffle bumps & marbling */}
        <circle cx="11.5" cy="14" r="2.2" fill="#74543E" />
        <circle cx="18.5" cy="12.5" r="2" fill="#4B3425" />
        <circle cx="20.5" cy="18.8" r="2.3" fill="#74543E" />
        <circle cx="12.8" cy="20.5" r="1.9" fill="#4B3425" />
        <path d="M10.5 17.5C12.8 16.2 15.8 17.6 18 15.8" stroke="#9C7B5E" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }
  if (productId === 'wool') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16.5" r="9.2" fill="#FAF2E1" stroke="#9A896E" strokeWidth="1.5" />
        <path d="M8.5 14C12 12.2 18.5 13 23.2 16.8" stroke="#C6B597" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9.6 20C13.6 17.4 19.6 17.6 23.6 20.6" stroke="#C6B597" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M14.2 7.8C12 12.8 12.8 19.4 16 25.2" stroke="#C6B597" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M19.8 8.6C20.2 12.4 19.5 16.6 17.4 20.2" stroke="#D8C9AE" strokeWidth="1.3" strokeLinecap="round" />
        {/* Tiny wooden knitting ribbon highlight */}
        <circle cx="12.6" cy="11.6" r="1.6" fill="#FFFFFF" opacity="0.85" />
      </svg>
    );
  }
  if (productId === 'duck_eggs') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 6.5C11.2 6.5 8 12.2 8 18.2C8 23.4 11.4 26.5 16 26.5C20.6 26.5 24 23.4 24 18.2C24 12.2 20.8 6.5 16 6.5Z" fill="#E6F2F7" stroke="#6E8FA3" strokeWidth="1.5" />
        <ellipse cx="13.2" cy="15.2" rx="1.6" ry="3.4" transform="rotate(14 13.2 15.2)" fill="#FFFFFF" />
      </svg>
    );
  }
  if (productId === 'honey') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="8.5" y="10.5" width="15" height="16.5" rx="4.5" fill="#F2A91E" stroke="#8F590A" strokeWidth="1.5" />
        <rect x="8" y="6.2" width="16" height="4.8" rx="2" fill="#D9922B" stroke="#7A4C0C" strokeWidth="1.3" />
        <path d="M11.8 14.5V22" stroke="#FFE28A" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <path d="M15.5 18L17.5 16.8L19.5 18V20.4L17.5 21.6L15.5 20.4Z" fill="#FFF3B8" stroke="#A8690D" strokeWidth="0.9" />
      </svg>
    );
  }
  if (productId === 'goat_milk') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="11.8" y="4.5" width="8.4" height="3.6" rx="1.2" fill="#B89668" stroke="#6E522E" strokeWidth="1.3" />
        <path d="M12.6 8.1H19.4L20.5 12.6L22.2 15.2V25C22.2 26.7 20.8 28 19.1 28H12.9C11.2 28 9.8 26.7 9.8 25V15.2L11.5 12.6L12.6 8.1Z" fill="#F7F0E4" stroke="#8A765E" strokeWidth="1.4" strokeLinejoin="round" />
        <rect x="10.2" y="18.6" width="11.6" height="4.4" fill="#C9A87B" opacity="0.85" />
      </svg>
    );
  }
  if (productId === 'fine_fleece') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16.5" r="9.4" fill="#DFBC94" stroke="#87613B" strokeWidth="1.5" />
        <path d="M8.5 14C12 12.2 18.5 13 23.2 16.8M9.6 20C13.6 17.4 19.6 17.6 23.6 20.6" stroke="#A67D53" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12.6" cy="11.6" r="1.8" fill="#FFF3E0" opacity="0.85" />
      </svg>
    );
  }
  if (productId === 'rich_compost') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M6 25C7 14 11.5 10 16 10C20.5 10 25 14 26 25H6Z" fill="#63412A" stroke="#382213" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="12" cy="19" r="1.5" fill="#8C6244" />
        <circle cx="19" cy="21" r="1.6" fill="#472D1C" />
        <path d="M16 11C16 7.5 19.5 6 21 7C20.5 9 18.5 10.5 16 11Z" fill="#59A842" stroke="#2D611F" strokeWidth="1.1" />
        <path d="M16 11C16 8 13 6.5 11.5 7.5C12 9.5 13.8 10.6 16 11Z" fill="#6EC253" stroke="#2D611F" strokeWidth="1.1" />
      </svg>
    );
  }
  if (productId === 'angora_fur') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="11.5" cy="17" r="5.5" fill="#FFFDF8" stroke="#A69A8A" strokeWidth="1.3" />
        <circle cx="20.5" cy="17" r="5.5" fill="#FFFDF8" stroke="#A69A8A" strokeWidth="1.3" />
        <circle cx="16" cy="12.5" r="5.8" fill="#FFFFFF" stroke="#A69A8A" strokeWidth="1.3" />
        <circle cx="16" cy="18.5" r="6" fill="#FAF4E8" />
        <path d="M13 15.5C14.5 14 17.5 14 19 15.5" stroke="#DED3C1" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (productId === 'turkey_feathers') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M9 26C11 19 16 11 24 6C24 14 18 22 9 26Z" fill="#B86B32" stroke="#5E2D0F" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M13 21C16 17 20 12 24 6" stroke="#FAF0DC" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M17.5 10.5C20 10.5 22 10 23.5 9" stroke="#F0C24D" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (productId === 'ostrich_egg') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="16.5" rx="9.2" ry="11.2" fill="#FBF4E4" stroke="#9E8B6E" strokeWidth="1.6" />
        <ellipse cx="12.5" cy="12.5" rx="2.2" ry="4" transform="rotate(18 12.5 12.5)" fill="#FFFFFF" />
        <circle cx="19" cy="19" r="0.9" fill="#C9B89B" />
        <circle cx="14.5" cy="22" r="0.8" fill="#C9B89B" />
      </svg>
    );
  }
  if (productId === 'buffalo_milk') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="11.8" y="4.5" width="8.4" height="3.6" rx="1.2" fill="#474240" stroke="#24201E" strokeWidth="1.3" />
        <path d="M12.6 8.1H19.4L20.5 12.6L22.2 15.2V25C22.2 26.7 20.8 28 19.1 28H12.9C11.2 28 9.8 26.7 9.8 25V15.2L11.5 12.6L12.6 8.1Z" fill="#FFFDF5" stroke="#5A524C" strokeWidth="1.4" strokeLinejoin="round" />
        <rect x="10.2" y="18.2" width="11.6" height="4.8" fill="#7D6B5D" />
        <path d="M12.5 20.6H19.5" stroke="#FFF4E0" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (productId === 'saddle_oil') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="12.5" y="4.5" width="7" height="4" rx="1" fill="#5E4026" stroke="#301F10" strokeWidth="1.2" />
        <path d="M12 8.5H20L23 16V25C23 26.8 21.6 28 19.8 28H12.2C10.4 28 9 26.8 9 25V16L12 8.5Z" fill="#B57A2E" stroke="#5C3B0C" strokeWidth="1.4" />
        <rect x="11" y="17.5" width="10" height="5.5" rx="1" fill="#E8D8BA" />
      </svg>
    );
  }
  if (productId === 'llama_wool') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16.5" r="9.4" fill="#EDE0C8" stroke="#8C7A5C" strokeWidth="1.4" />
        <path d="M9 14C13 12 19 13 23 17M10 20C14 18 19 18 22.5 21" stroke="#C4B090" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (productId === 'peacock_feathers') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M8 27C10 20 14 13 22 6" stroke="#2D9668" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="21" cy="10" rx="6.2" ry="7.4" transform="rotate(32 21 10)" fill="#2D9668" stroke="#145236" strokeWidth="1.3" />
        <circle cx="21" cy="10" r="3" fill="#3B82F6" stroke="#F7D147" strokeWidth="1.4" />
      </svg>
    );
  }
  if (productId === 'winter_milk') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="11.8" y="4.5" width="8.4" height="3.6" rx="1.2" fill="#5D9BE3" stroke="#285080" strokeWidth="1.3" />
        <path d="M12.6 8.1H19.4L20.5 12.6L22.2 15.2V25C22.2 26.7 20.8 28 19.1 28H12.9C11.2 28 9.8 26.7 9.8 25V15.2L11.5 12.6L12.6 8.1Z" fill="#EFF7FF" stroke="#5B86AD" strokeWidth="1.4" />
        <rect x="10.2" y="18.2" width="11.6" height="4.8" fill="#82BDF0" />
        <circle cx="16" cy="20.6" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (productId === 'goose_eggs') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="17" rx="8.4" ry="10.5" fill="#FFFDF7" stroke="#A69984" strokeWidth="1.5" />
        <ellipse cx="13" cy="13.5" rx="1.8" ry="3.4" transform="rotate(14 13 13.5)" fill="#FFFFFF" />
      </svg>
    );
  }
  if (productId === 'yak_wool') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16.5" r="9.4" fill="#634836" stroke="#2E1F16" strokeWidth="1.5" />
        <path d="M9 14.5C13 12 19 13 23 17M9.5 20.5C14 18 19 18 22.8 21" stroke="#8C6B53" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (productId === 'emu_oil') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="13" y="4.5" width="6" height="4" rx="1" fill="#478C9E" stroke="#1E4B57" strokeWidth="1.2" />
        <path d="M12.5 8.5H19.5L22.5 16V25C22.5 26.6 21 28 19.2 28H12.8C11 28 9.5 26.6 9.5 25V16L12.5 8.5Z" fill="#7CCCE0" stroke="#2C697A" strokeWidth="1.4" />
        <path d="M12.5 16V22" stroke="#DDF7FF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (productId === 'forest_berries') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="19" r="5.5" fill="#B52B52" stroke="#631029" strokeWidth="1.3" />
        <circle cx="20" cy="19.5" r="5" fill="#9E2246" stroke="#631029" strokeWidth="1.3" />
        <circle cx="16" cy="12.8" r="5" fill="#D13B66" stroke="#631029" strokeWidth="1.3" />
        <path d="M13 8.5L16 10.5L19 8" stroke="#3F8236" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (productId === 'wild_herbs') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V8M16 18L9 13M16 15L23 11M16 22L10 20M16 21L22 18" stroke="#2D7840" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="8.5" cy="12" rx="3.2" ry="1.8" transform="rotate(-24 8.5 12)" fill="#52BA68" />
        <ellipse cx="23.5" cy="10" rx="3.2" ry="1.8" transform="rotate(24 23.5 10)" fill="#52BA68" />
        <ellipse cx="16" cy="6.5" rx="2.4" ry="3.2" fill="#63CF7A" />
      </svg>
    );
  }
  if (productId === 'fresh_caviar') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="20" rx="10.5" ry="5.6" fill="#D4A63A" stroke="#755610" strokeWidth="1.4" />
        <ellipse cx="16" cy="17" rx="9.2" ry="4.4" fill="#2A2622" />
        <circle cx="12" cy="17" r="2.2" fill="#E34B2B" />
        <circle cx="16.5" cy="15.8" r="2.3" fill="#F26A38" />
        <circle cx="20.5" cy="17.5" r="2.1" fill="#D93D22" />
        <circle cx="14.5" cy="18.8" r="1.9" fill="#F27E49" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Bottle cap */}
      <rect x="11.8" y="4.5" width="8.4" height="3.6" rx="1.2" fill="#4E94C4" stroke="#245375" strokeWidth="1.3" />
      {/* Bottle neck + body */}
      <path d="M12.6 8.1H19.4L20.5 12.6L22.2 15.2V25C22.2 26.7 20.8 28 19.1 28H12.9C11.2 28 9.8 26.7 9.8 25V15.2L11.5 12.6L12.6 8.1Z" fill="#EAF4FA" stroke="#5A7E96" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Fresh milk fill */}
      <path d="M11 16.2H21V24.8C21 25.9 20.1 26.8 19 26.8H13C11.9 26.8 11 25.9 11 24.8V16.2Z" fill="#FFFDF7" />
      {/* Blue farm label band */}
      <rect x="10.2" y="18.6" width="11.6" height="4.4" fill="#6BB2DF" opacity="0.85" />
      <path d="M12.5 20.8H19.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function BuildingIcon({ type, className = 'w-6 h-6' }: { type: BuildingType; className?: string }) {
  if (type === 'windmill') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M12 28L13.6 13H18.4L20 28H12Z" fill="#CCA471" stroke="#6B4829" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M12.5 13L16 8L19.5 13H12.5Z" fill="#B94B38" stroke="#6B2B20" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M14.5 28V22H17.5V28" fill="#6B4829" />
        {/* 4-blade sails */}
        <path d="M16 14L7 5.5L9.5 4L16 14Z" fill="#FAF0D7" stroke="#6B4829" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M16 14L25 5.5L26.5 8L16 14Z" fill="#FAF0D7" stroke="#6B4829" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M16 14L25 22.5L22.5 24L16 14Z" fill="#FAF0D7" stroke="#6B4829" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M16 14L7 22.5L5.5 20L16 14Z" fill="#FAF0D7" stroke="#6B4829" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="16" cy="14" r="2" fill="#6B4829" />
      </svg>
    );
  }
  if (type === 'bakery') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        {/* Chimney */}
        <rect x="7" y="5" width="4.5" height="9" fill="#C97655" stroke="#7A3C26" strokeWidth="1.3" />
        {/* Smoke puff */}
        <circle cx="9.2" cy="3.2" r="1.8" fill="#EDEAE2" />
        {/* Body */}
        <rect x="6" y="14" width="20" height="14" rx="1.5" fill="#F6EBD4" stroke="#7A5A3A" strokeWidth="1.4" />
        {/* Roof */}
        <path d="M4 15L16 6.5L28 15H4Z" fill="#C94236" stroke="#7A241D" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Brick oven dome */}
        <path d="M8.5 28V22.5C8.5 19.5 13.5 19.5 13.5 22.5V28H8.5Z" fill="#FF9234" stroke="#8C3E18" strokeWidth="1.4" />
        {/* Door */}
        <rect x="18" y="19.5" width="5" height="8.5" rx="1" fill="#784E2C" stroke="#4D3018" strokeWidth="1.2" />
      </svg>
    );
  }
  if (type === 'dairy') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        {/* Roof */}
        <path d="M4 14.5L16 6L28 14.5H4Z" fill="#3B6E9C" stroke="#224666" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Cream walls */}
        <rect x="6" y="14" width="20" height="14" rx="1.2" fill="#F9F3E3" stroke="#537491" strokeWidth="1.4" />
        {/* Blue trim & door */}
        <rect x="6" y="25" width="20" height="3" fill="#4786BD" />
        <rect x="10" y="18.5" width="6" height="9.5" rx="1" fill="#4786BD" stroke="#224666" strokeWidth="1.2" />
        {/* Butter churn barrel */}
        <rect x="20" y="19" width="5.2" height="7" rx="1" fill="#C8935B" stroke="#6B4829" strokeWidth="1.2" />
        <path d="M22.6 19V14.5M21 15H24.2" stroke="#6B4829" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'loom') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5 10.5L16 5.5L27 10.5H5Z" fill="#8D5B8C" stroke="#4D2C4D" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M7.5 10.5V26M24.5 10.5V26" stroke="#6B4829" strokeWidth="2.2" />
        <rect x="9" y="18" width="11" height="8" rx="1" fill="#C4925A" stroke="#6B4829" strokeWidth="1.3" />
        <rect x="10.5" y="16" width="8" height="3" fill="#6296BF" />
        <circle cx="22.5" cy="18.5" r="4.5" fill="none" stroke="#6B4829" strokeWidth="2" />
        <path d="M22.5 14V23M18 18.5H27" stroke="#A67444" strokeWidth="1.2" />
      </svg>
    );
  }
  if (type === 'kitchen') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="19" y="5" width="4.5" height="9" fill="#8F877D" stroke="#4F4942" strokeWidth="1.3" />
        <path d="M4.5 14.5L16 6.5L27.5 14.5H4.5Z" fill="#9E4B28" stroke="#5E2912" strokeWidth="1.3" strokeLinejoin="round" />
        <rect x="6" y="14" width="20" height="14" rx="1.5" fill="#9C948A" stroke="#4F4942" strokeWidth="1.4" />
        <rect x="11" y="21" width="10" height="7" rx="1" fill="#FF7B24" stroke="#6E2E0C" strokeWidth="1.2" />
        <rect x="11.5" y="15.5" width="9" height="5" rx="1.4" fill="#C97036" stroke="#693514" strokeWidth="1.2" />
      </svg>
    );
  }
  if (type === 'ice_cream_parlor') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M14 9L16 13L18 9H14Z" fill="#E3A857" stroke="#8C5D1C" strokeWidth="1" />
        <circle cx="16" cy="7.2" r="2.8" fill="#F29EB0" stroke="#9C4B60" strokeWidth="1.1" />
        <path d="M4.5 14L7.5 10H24.5L27.5 14H4.5Z" fill="#EC7A9B" stroke="#8C3650" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M10.5 10L9.5 14H13.5L14 10H10.5ZM18 10L18.5 14H22.5L21.5 10H18Z" fill="#FFFDF7" />
        <rect x="6" y="14" width="20" height="14" rx="1.2" fill="#FFF8E8" stroke="#9C7A68" strokeWidth="1.4" />
        <rect x="11" y="18.5" width="10" height="9.5" rx="1" fill="#9BD7E8" stroke="#4D8A9C" strokeWidth="1.2" />
      </svg>
    );
  }
  if (type === 'winery') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M4.5 13.5L16 6L27.5 13.5H4.5Z" fill="#6E355E" stroke="#3B1830" strokeWidth="1.4" strokeLinejoin="round" />
        <rect x="6" y="13.5" width="20" height="14.5" rx="1.2" fill="#C4B9AA" stroke="#635B50" strokeWidth="1.4" />
        <path d="M11 28V20C11 16.8 21 16.8 21 20V28H11Z" fill="#6E4427" stroke="#3B2210" strokeWidth="1.3" />
        <circle cx="16" cy="21" r="1.4" fill="#9E4A7A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Striped awning */}
      <path d="M4.5 11.5L7.5 6.5H24.5L27.5 11.5H4.5Z" fill="#D1424C" stroke="#7A2128" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M10.5 6.5L9.5 11.5H13.5L14 6.5H10.5ZM18 6.5L18.5 11.5H22.5L21.5 6.5H18Z" fill="#FFF8ED" />
      {/* Posts */}
      <path d="M7.5 11.5V20M24.5 11.5V20" stroke="#6B4829" strokeWidth="2" />
      {/* Counter */}
      <rect x="5.5" y="19.5" width="21" height="8.5" rx="1.2" fill="#B57E48" stroke="#6B4829" strokeWidth="1.4" />
      {/* Press vat & crank */}
      <rect x="12.5" y="13.5" width="7" height="6" rx="1" fill="#DE3747" stroke="#7A2128" strokeWidth="1.2" />
      <path d="M16 13.5V10.5M12.5 10.5H19.5" stroke="#5A391E" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function CraftedIcon({ itemId, className = 'w-6 h-6' }: { itemId: CraftedItemId; className?: string }) {
  if (itemId === 'flour') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 7.5L13 10.5H19L21 7.5C19 6 13 6 11 7.5Z" fill="#E6D5B3" stroke="#8F7347" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M10.5 11C7.5 14 7 24.5 10 26.8H22C25 24.5 24.5 14 21.5 11H10.5Z" fill="#F8F1DF" stroke="#8F7347" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M12.2 11.5H19.8" stroke="#C89E4A" strokeWidth="1.8" strokeLinecap="round" />
        {/* Tiny wheat emblem on bag */}
        <path d="M16 22V15.5" stroke="#9C7116" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="14" cy="18.2" r="1.4" fill="#E6B43C" />
        <circle cx="18" cy="18.2" r="1.4" fill="#E6B43C" />
      </svg>
    );
  }
  if (itemId === 'bread') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5.5 20.5C5.5 13 9.8 9.5 16 9.5C22.2 9.5 26.5 13 26.5 20.5C26.5 23.2 24.2 24.8 21.5 24.8H10.5C7.8 24.8 5.5 23.2 5.5 20.5Z" fill="#D98B36" stroke="#7D4813" strokeWidth="1.5" />
        <path d="M11 12.2L13.5 16.5M16 11.2L18 16M21 12.5L22.2 16.5" stroke="#F7CE86" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'cheese') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5 17.5L19.5 9L27 14.5V24.5H5V17.5Z" fill="#F5C83B" stroke="#9E730B" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M5 17.5H27V24.5H5V17.5Z" fill="#EAB423" stroke="#9E730B" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="11" cy="21" r="2.1" fill="#C99110" />
        <circle cx="19.5" cy="20.2" r="2.5" fill="#C99110" />
        <circle cx="24" cy="22.8" r="1.2" fill="#C99110" />
        <circle cx="15.5" cy="14.2" r="1.3" fill="#FFF3A8" />
      </svg>
    );
  }
  if (itemId === 'sugar') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M10 11H22L24 26H8L10 11Z" fill="#FFFDF7" stroke="#9C8B74" strokeWidth="1.4" strokeLinejoin="round" />
        <rect x="11" y="15" width="10" height="6" rx="1" fill="#D4EBFA" />
        <path d="M10 11L12.5 7.5H19.5L22 11" fill="#EDE4D3" stroke="#9C8B74" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    );
  }
  if (itemId === 'soy_feed') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M9.5 10.5H22.5L24.5 26.5H7.5L9.5 10.5Z" fill="#9BC95E" stroke="#476B20" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M11 7L13 10.5H19L21 7H11Z" fill="#81B046" stroke="#476B20" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="14" cy="18.5" r="2.2" fill="#DCEFA8" />
        <circle cx="18.2" cy="16.2" r="2" fill="#DCEFA8" />
      </svg>
    );
  }
  if (itemId === 'brioche_cake') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6.5" y="16" width="19" height="9.5" rx="3" fill="#E39E39" stroke="#854E0C" strokeWidth="1.4" />
        <path d="M6.5 16.5C6.5 12 10.5 10 16 10C21.5 10 25.5 12 25.5 16.5H6.5Z" fill="#FFF7E3" stroke="#9C7A49" strokeWidth="1.3" />
        <circle cx="16" cy="9" r="2.4" fill="#DE3C2C" />
      </svg>
    );
  }
  if (itemId === 'honey_pumpkin_pie') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="19.5" rx="11" ry="6.2" fill="#E39D46" stroke="#8C4F0F" strokeWidth="1.4" />
        <ellipse cx="16" cy="18" rx="8.8" ry="4.5" fill="#D96B1A" />
        <circle cx="16" cy="16.5" r="2.2" fill="#FFF8E8" />
      </svg>
    );
  }
  if (itemId === 'goat_cheese') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="19" rx="9.8" ry="5.6" fill="#F5ECD8" stroke="#9C896A" strokeWidth="1.4" />
        <ellipse cx="16" cy="15.5" rx="9.2" ry="4.8" fill="#FFFDF7" stroke="#9C896A" strokeWidth="1.3" />
        <circle cx="13" cy="15" r="1.2" fill="#81B046" />
        <circle cx="18.5" cy="16" r="1" fill="#81B046" />
      </svg>
    );
  }
  if (itemId === 'iced_latte') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M18.5 5L16.5 11" stroke="#3D6B4A" strokeWidth="2" strokeLinecap="round" />
        <path d="M9.5 11H22.5L20.5 27H11.5L9.5 11Z" fill="#B57A4B" stroke="#5E3518" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M10.4 15H21.6L21 20H11L10.4 15Z" fill="#F5EAD8" opacity="0.7" />
        <rect x="13" y="13" width="3.5" height="3.5" rx="0.6" fill="#FFFFFF" opacity="0.85" />
      </svg>
    );
  }
  if (itemId === 'blueberry_jam') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="9" y="10.5" width="14" height="16.5" rx="4.2" fill="#4658B3" stroke="#1E2866" strokeWidth="1.4" />
        <rect x="11.5" y="15.2" width="9" height="6.8" rx="1.4" fill="#FFF8EC" stroke="#BFC7EB" strokeWidth="1" />
        <circle cx="16" cy="18.6" r="2" fill="#4658B3" />
        <rect x="8.2" y="6.8" width="15.6" height="5" rx="2" fill="#E3D2F5" stroke="#4D4085" strokeWidth="1.3" />
      </svg>
    );
  }
  if (itemId === 'lavender_syrup') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="13" y="4.5" width="6" height="4" rx="1" fill="#C9A255" stroke="#705118" strokeWidth="1.2" />
        <path d="M13.2 8.5H18.8L22 15.5V25C22 26.8 20.6 28 19 28H13C11.4 28 10 26.8 10 25V15.5L13.2 8.5Z" fill="#9A66D9" stroke="#532B85" strokeWidth="1.4" />
        <rect x="11.8" y="17.5" width="8.4" height="5.5" rx="1.2" fill="#FAF5FF" />
      </svg>
    );
  }
  if (itemId === 'yarn') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16.5" r="9" fill="#E6C5A3" stroke="#8C6540" strokeWidth="1.4" />
        <path d="M8.5 14C12 12 18.5 13 23.2 16.8M9.5 20C14 17.5 19.5 18 23.5 21M14 8C12 13 13 19 16.5 25" stroke="#A67A51" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'fabric') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="10" width="20" height="12" rx="2.5" fill="#6296BF" stroke="#2D5578" strokeWidth="1.4" />
        <ellipse cx="9" cy="16" rx="2.6" ry="5.5" fill="#95C1E3" stroke="#2D5578" strokeWidth="1.3" />
        <ellipse cx="9" cy="16" rx="1" ry="2.2" fill="#2D5578" />
      </svg>
    );
  }
  if (itemId === 'cozy_sweater') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 7L5 12L7.5 16L10.5 13.5V25.5H21.5V13.5L24.5 16L27 12L21 7C19.5 9 12.5 9 11 7Z" fill="#C95C4B" stroke="#752C21" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M10.5 19H21.5" stroke="#F7E4C8" strokeWidth="2.2" />
      </svg>
    );
  }
  if (itemId === 'truffle_risotto') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5.5 16.5H26.5C26 22.8 21.8 26 16 26C10.2 26 6 22.8 5.5 16.5Z" fill="#E8D8BE" stroke="#786042" strokeWidth="1.4" />
        <ellipse cx="16" cy="16" rx="9.5" ry="3.8" fill="#F0DFBA" stroke="#9C845E" strokeWidth="1.2" />
        <circle cx="13" cy="15.5" r="1.8" fill="#5D4230" />
        <circle cx="18.8" cy="16.2" r="1.5" fill="#5D4230" />
      </svg>
    );
  }
  if (itemId === 'golden_hashbrowns') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="20" rx="11" ry="5.5" fill="#FFFDF7" stroke="#A69882" strokeWidth="1.3" />
        <rect x="9.5" y="12.5" width="13" height="10" rx="3" fill="#E09E32" stroke="#8C590C" strokeWidth="1.4" />
        <path d="M12.5 16H19.5M12.5 19H18" stroke="#F7D58A" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'sunflower_oil') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="13" y="4.5" width="6" height="4" rx="1" fill="#8C6232" stroke="#4D3314" strokeWidth="1.2" />
        <path d="M13 8.5H19L22.5 16V24.8C22.5 26.6 21 28 19.2 28H12.8C11 28 9.5 26.6 9.5 24.8V16L13 8.5Z" fill="#F0BC24" stroke="#997006" strokeWidth="1.4" />
        <circle cx="16" cy="20" r="3" fill="#FFF3B0" stroke="#A8780A" strokeWidth="1" />
      </svg>
    );
  }
  if (itemId === 'strawberry_gelato') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 16L16 28L21 16H11Z" fill="#E3A857" stroke="#8C5D1C" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="16" cy="12" r="6" fill="#F26B8A" stroke="#8C2840" strokeWidth="1.4" />
        <circle cx="16" cy="6.2" r="2" fill="#DE3747" />
      </svg>
    );
  }
  if (itemId === 'mint_cream') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 16L16 28L21 16H11Z" fill="#E3A857" stroke="#8C5D1C" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="16" cy="12" r="6" fill="#6FE0B0" stroke="#237553" strokeWidth="1.4" />
        <circle cx="14" cy="10" r="1.2" fill="#4A2E1B" />
        <circle cx="18.2" cy="13.5" r="1.2" fill="#4A2E1B" />
      </svg>
    );
  }
  if (itemId === 'tropical_sorbet') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M7 18H25C24.5 23.5 20.8 27 16 27C11.2 27 7.5 23.5 7 18Z" fill="#FFF8E8" stroke="#9E8B6E" strokeWidth="1.4" />
        <circle cx="12.5" cy="15" r="4.8" fill="#F5BE2E" stroke="#9C6E08" strokeWidth="1.2" />
        <circle cx="19.5" cy="15" r="4.8" fill="#F07B56" stroke="#8F3B20" strokeWidth="1.2" />
      </svg>
    );
  }
  if (itemId === 'grape_juice') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="13" y="4" width="6" height="4" rx="1" fill="#8C6232" stroke="#4D3314" strokeWidth="1.2" />
        <path d="M13 8H19L22 15.5V25C22 26.7 20.7 28 19 28H13C11.3 28 10 26.7 10 25V15.5L13 8Z" fill="#7D41A8" stroke="#3D1A59" strokeWidth="1.4" />
        <rect x="11.5" y="17.5" width="9" height="5.5" rx="1.2" fill="#F5EBFA" />
      </svg>
    );
  }
  if (itemId === 'melon_cooler') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M19 5L16.5 11.5" stroke="#42A652" strokeWidth="2" strokeLinecap="round" />
        <path d="M9.5 11H22.5L20.5 27H11.5L9.5 11Z" fill="#F06772" stroke="#942C36" strokeWidth="1.4" strokeLinejoin="round" />
        <rect x="12.5" y="13.5" width="3.5" height="3.5" rx="0.6" fill="#FFFFFF" opacity="0.85" />
      </svg>
    );
  }
  if (itemId === 'fiery_salsa') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5.5 16.5H26.5C26 22.8 21.8 26 16 26C10.2 26 6 22.8 5.5 16.5Z" fill="#593B28" stroke="#2E1C10" strokeWidth="1.4" />
        <ellipse cx="16" cy="16" rx="9.5" ry="3.8" fill="#D93626" stroke="#7A1810" strokeWidth="1.2" />
        <circle cx="13" cy="15.5" r="1.3" fill="#82C956" />
        <circle cx="18.5" cy="16.2" r="1.3" fill="#F5D36A" />
      </svg>
    );
  }
  if (itemId === 'angora_scarf') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="11" width="20" height="7" rx="3.5" fill="#F2E4EC" stroke="#8C6B7D" strokeWidth="1.4" />
        <path d="M18 16.5H24V27H18V16.5Z" fill="#E8D3DF" stroke="#8C6B7D" strokeWidth="1.4" />
        <path d="M19.5 27V29M21 27V29M22.5 27V29" stroke="#8C6B7D" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'feather_pillow') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="5" y="9" width="22" height="14" rx="5" fill="#FFFDF7" stroke="#9C8974" strokeWidth="1.5" />
        <path d="M10 13.5C13 15.5 19 15.5 22 13.5M10 18.5C13 16.5 19 16.5 22 18.5" stroke="#DECDB8" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'grand_sponge_cake') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="17" width="20" height="9.5" rx="2.5" fill="#F2C864" stroke="#8C6214" strokeWidth="1.4" />
        <rect x="8.5" y="10.5" width="15" height="7" rx="2" fill="#FFF7E3" stroke="#9C7A49" strokeWidth="1.3" />
        <circle cx="16" cy="8" r="2.6" fill="#DE3747" />
      </svg>
    );
  }
  if (itemId === 'garlic_herb_bread') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="5" y="13" width="22" height="11" rx="5.5" fill="#DE9A40" stroke="#7A4812" strokeWidth="1.5" />
        <path d="M11 14L13 22M16 13.5L18 22.5M21 14L22.5 21.5" stroke="#F7D896" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="14" cy="17.5" r="1.2" fill="#4B8E33" />
        <circle cx="19" cy="16.5" r="1.2" fill="#4B8E33" />
      </svg>
    );
  }
  if (itemId === 'spicy_kimchi') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="9" y="10" width="14" height="17" rx="3.5" fill="#D93B2B" stroke="#751A12" strokeWidth="1.4" />
        <rect x="8" y="6.5" width="16" height="4.5" rx="2" fill="#EDE4D3" stroke="#8C7E6A" strokeWidth="1.3" />
        <path d="M12 16C14 14 18 18 20 15.5M12 21C14 19 18 23 20 20.5" stroke="#FFB8A8" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'mega_omelette') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="20" rx="11.5" ry="6" fill="#FFFDF7" stroke="#A69882" strokeWidth="1.3" />
        <path d="M7.5 19.5C7.5 13 11.5 10.5 16 10.5C20.5 10.5 24.5 13 24.5 19.5Z" fill="#F5C938" stroke="#9C7308" strokeWidth="1.4" />
        <circle cx="13.5" cy="15.5" r="1.2" fill="#4B8E33" />
        <circle cx="18.5" cy="16" r="1.2" fill="#D93B2B" />
      </svg>
    );
  }
  if (itemId === 'oatmeal_cookies') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="13" cy="18" r="7.5" fill="#C99455" stroke="#754D1E" strokeWidth="1.4" />
        <circle cx="20" cy="14" r="6.8" fill="#D9A86A" stroke="#754D1E" strokeWidth="1.3" />
        <circle cx="18" cy="13" r="1.2" fill="#593518" />
        <circle cx="22" cy="15.5" r="1.1" fill="#593518" />
        <circle cx="11" cy="17" r="1.2" fill="#593518" />
        <circle cx="14.5" cy="20.5" r="1.1" fill="#593518" />
      </svg>
    );
  }
  if (itemId === 'winter_eggnog') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M10 11H22L20.5 26H11.5L10 11Z" fill="#F7EAD0" stroke="#9C845E" strokeWidth="1.4" />
        <rect x="9" y="8.5" width="14" height="3.2" rx="1.6" fill="#FFFFFF" />
        <path d="M20 9L24.5 5" stroke="#8C4820" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'emu_balm') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="7" y="13" width="18" height="12" rx="3" fill="#7CCCE0" stroke="#285F6E" strokeWidth="1.4" />
        <rect x="8.5" y="9" width="15" height="4.5" rx="1.5" fill="#FFFDF7" stroke="#8C7E6A" strokeWidth="1.3" />
        <rect x="11" y="16.5" width="10" height="5" rx="1" fill="#E6FAFF" />
      </svg>
    );
  }
  if (itemId === 'llama_coat') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 6L6 11L8.5 16L11 13.5V27H21V13.5L23.5 16L26 11L21 6H11Z" fill="#E0CEAD" stroke="#7A6546" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M16 9V27" stroke="#8C4D36" strokeWidth="1.8" />
        <path d="M11 20H21" stroke="#C94B3B" strokeWidth="2.2" />
      </svg>
    );
  }
  if (itemId === 'peacock_fan') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M4 22C4 11 9.5 6 16 6C22.5 6 28 11 28 22L16 26L4 22Z" fill="#2D9668" stroke="#145236" strokeWidth="1.4" />
        <circle cx="10.5" cy="14" r="2.1" fill="#3B82F6" stroke="#F7D147" strokeWidth="1.1" />
        <circle cx="16" cy="11.5" r="2.2" fill="#3B82F6" stroke="#F7D147" strokeWidth="1.1" />
        <circle cx="21.5" cy="14" r="2.1" fill="#3B82F6" stroke="#F7D147" strokeWidth="1.1" />
      </svg>
    );
  }
  if (itemId === 'yak_blanket') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="10" width="20" height="13" rx="3" fill="#6E4E3A" stroke="#332116" strokeWidth="1.4" />
        <path d="M6 15H26M6 19H26" stroke="#D9A84E" strokeWidth="1.8" />
      </svg>
    );
  }
  if (itemId === 'garden_stir_fry') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5 17H27C26.5 23 22 26 16 26C10 26 5.5 23 5 17Z" fill="#5E4F42" stroke="#2E261F" strokeWidth="1.4" />
        <circle cx="12" cy="15" r="3" fill="#43A047" />
        <circle cx="17" cy="14.5" r="2.8" fill="#F5BC2E" />
        <circle cx="21" cy="16" r="2.6" fill="#E36226" />
      </svg>
    );
  }
  if (itemId === 'eggplant_parmesan') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="5" y="12" width="22" height="13" rx="3" fill="#D94532" stroke="#751E14" strokeWidth="1.4" />
        <ellipse cx="12" cy="17.5" rx="4.2" ry="3" fill="#5D2E7E" />
        <ellipse cx="20" cy="18.5" rx="4.2" ry="3" fill="#5D2E7E" />
        <path d="M8 14C12 12 20 12 24 14" stroke="#FFF2BD" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'caviar_toast') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="12" width="20" height="12" rx="3" fill="#D9A15B" stroke="#7D521E" strokeWidth="1.4" />
        <ellipse cx="16" cy="17.5" rx="6.2" ry="4" fill="#2A2622" />
        <circle cx="13.5" cy="17.2" r="1.8" fill="#E84B2B" />
        <circle cx="17.5" cy="16.8" r="1.9" fill="#F26A38" />
        <circle cx="16" cy="19.2" r="1.6" fill="#D93D22" />
      </svg>
    );
  }
  if (itemId === 'vanilla_gelato') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M11 16L16 28L21 16H11Z" fill="#E3A857" stroke="#8C5D1C" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="16" cy="12" r="6" fill="#FAF0CF" stroke="#9C8454" strokeWidth="1.4" />
        <circle cx="14" cy="11" r="0.9" fill="#6B3D1A" />
        <circle cx="18" cy="13" r="0.9" fill="#6B3D1A" />
      </svg>
    );
  }
  if (itemId === 'berry_elixir') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="13" y="4" width="6" height="4.5" rx="1" fill="#C9A255" stroke="#705118" strokeWidth="1.2" />
        <circle cx="16" cy="19" r="8.5" fill="#C42B5E" stroke="#66102C" strokeWidth="1.4" />
        <path d="M12.5 16C13.5 13.5 16 13 18 13.5" stroke="#FFA8C4" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'craft_ale') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M21 14H25C26.5 14 27 15.5 27 18.5C27 21.5 26.5 23 25 23H21" stroke="#8C5C24" strokeWidth="2.2" />
        <rect x="8" y="10" width="13.5" height="17" rx="2.5" fill="#D99426" stroke="#754A0C" strokeWidth="1.4" />
        <rect x="7" y="6.5" width="15.5" height="5.2" rx="2.6" fill="#FFFDF5" stroke="#C9BDAA" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Jam jar */}
      <rect x="9" y="10.5" width="14" height="16.5" rx="4.2" fill="#D93648" stroke="#7A1824" strokeWidth="1.4" />
      {/* Glossy highlight */}
      <path d="M12.2 14.2V22.5" stroke="#FF929E" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
      {/* Label */}
      <rect x="11.5" y="15.2" width="9" height="6.8" rx="1.4" fill="#FFF8EC" stroke="#D1BA92" strokeWidth="1" />
      <circle cx="16" cy="18.6" r="2" fill="#DE3747" />
      {/* Gingham cloth lid */}
      <rect x="8.2" y="6.8" width="15.6" height="5" rx="2" fill="#F2D06B" stroke="#8C670C" strokeWidth="1.3" />
      <path d="M9.5 11.2H22.5" stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="2 2" />
    </svg>
  );
}

export function DecorIcon({ type, className = 'w-6 h-6' }: { type: DecorType; className?: string }) {
  if (type === 'cobble_path') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="6" width="24" height="20" rx="3" fill="#9E988A" stroke="#6E695E" strokeWidth="1.4" />
        <rect x="6.5" y="8.5" width="8" height="6.5" rx="1.5" fill="#CCC6B8" />
        <rect x="16.5" y="8.5" width="9" height="6.5" rx="1.5" fill="#BEB8AA" />
        <rect x="6.5" y="17" width="11" height="6.5" rx="1.5" fill="#B8B2A4" />
        <rect x="19.5" y="17" width="6" height="6.5" rx="1.5" fill="#D1CBBE" />
      </svg>
    );
  }
  if (type === 'wood_fence') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="12" width="24" height="3.2" rx="1" fill="#C4935A" stroke="#6E4A25" strokeWidth="1.2" />
        <rect x="4" y="19" width="24" height="3.2" rx="1" fill="#B6854C" stroke="#6E4A25" strokeWidth="1.2" />
        <rect x="6.5" y="7" width="4" height="20" rx="1" fill="#A97843" stroke="#6E4A25" strokeWidth="1.3" />
        <rect x="21.5" y="7" width="4" height="20" rx="1" fill="#A97843" stroke="#6E4A25" strokeWidth="1.3" />
      </svg>
    );
  }
  if (type === 'flower_bed') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="18" width="24" height="8.5" rx="1.5" fill="#A67444" stroke="#664322" strokeWidth="1.4" />
        <ellipse cx="16" cy="17" rx="10" ry="4" fill="#468E3E" />
        <circle cx="10" cy="14" r="3.4" fill="#E85A70" />
        <circle cx="16" cy="12" r="3.6" fill="#F2C94C" />
        <circle cx="22" cy="14" r="3.3" fill="#9B6BD4" />
        <circle cx="16" cy="12" r="1.2" fill="#FFF7D6" />
      </svg>
    );
  }
  if (type === 'hay_bale') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="22" cy="17" rx="5.5" ry="7.5" fill="#D5A635" stroke="#8C6711" strokeWidth="1.3" />
        <path d="M10 9.5H22C24.5 9.5 26 12.8 26 17C26 21.2 24.5 24.5 22 24.5H10C7.5 24.5 6 21.2 6 17C6 12.8 7.5 9.5 10 9.5Z" fill="#E8BF4C" stroke="#8C6711" strokeWidth="1.4" />
        <path d="M12.5 9.8V24.2M18 9.8V24.2" stroke="#8C6711" strokeWidth="1.5" />
        <ellipse cx="10" cy="17" rx="3.8" ry="6.5" fill="#D1A132" />
      </svg>
    );
  }
  if (type === 'street_lamp') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="13" y="25" width="6" height="3.5" rx="1" fill="#3B4046" />
        <path d="M16 25V7H22" stroke="#3B4046" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18.5 10H25.5L24.5 15H19.5L18.5 10Z" fill="#FFE8A3" stroke="#8F6314" strokeWidth="1.3" />
        <path d="M17.5 10H26.5L22 7L17.5 10Z" fill="#3B4046" />
        <circle cx="22" cy="12.5" r="5" fill="#FFD166" opacity="0.28" />
      </svg>
    );
  }
  if (type === 'wishing_well') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M5 13L16 5L27 13H5Z" fill="#7D543B" stroke="#4D3120" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M8.5 13V20M23.5 13V20" stroke="#7A4F2C" strokeWidth="2.2" />
        <line x1="16" y1="12" x2="16" y2="17" stroke="#CBB183" strokeWidth="1.5" />
        <rect x="13.5" y="16.5" width="5" height="3.5" rx="0.8" fill="#A67444" stroke="#593B1F" strokeWidth="1" />
        <rect x="7" y="19.5" width="18" height="8" rx="2" fill="#9E988D" stroke="#5E5A52" strokeWidth="1.4" />
        <ellipse cx="16" cy="20" rx="7.5" ry="2" fill="#57A9CF" />
      </svg>
    );
  }
  if (type === 'dirt_path') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="6" width="24" height="20" rx="3" fill="#B5895A" stroke="#75522F" strokeWidth="1.4" />
        <circle cx="10.5" cy="12" r="1.4" fill="#8C643C" />
        <circle cx="20.5" cy="19.5" r="1.8" fill="#8C643C" />
        <circle cx="15" cy="21" r="1.1" fill="#C99F72" />
      </svg>
    );
  }
  if (type === 'stone_wall') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="11" width="24" height="14" rx="2" fill="#8F8B82" stroke="#524E47" strokeWidth="1.4" />
        <path d="M4 18H28M12 11V18M22 11V18M16 18V25" stroke="#524E47" strokeWidth="1.3" />
      </svg>
    );
  }
  if (type === 'wood_bench') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="10" width="20" height="5" rx="1" fill="#B57E48" stroke="#63401F" strokeWidth="1.2" />
        <rect x="5" y="17" width="22" height="4" rx="1" fill="#C9945E" stroke="#63401F" strokeWidth="1.3" />
        <path d="M8 21V26M24 21V26" stroke="#63401F" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'scarecrow') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V14M7 16H25" stroke="#7A4F2C" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="12" y="14" width="8" height="8" rx="1" fill="#D98B36" stroke="#7A4812" strokeWidth="1.2" />
        <circle cx="16" cy="10.5" r="3.6" fill="#E8C99B" stroke="#7A5A32" strokeWidth="1.2" />
        <path d="M10 8.5H22L19 4.5H13L10 8.5Z" fill="#6E4427" stroke="#3D2210" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === 'picnic_table') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="13" width="20" height="4" rx="1" fill="#D94A4A" stroke="#7A2222" strokeWidth="1.2" />
        <rect x="4" y="19" width="24" height="3" rx="1" fill="#B57E48" stroke="#63401F" strokeWidth="1.2" />
        <path d="M11 17L8 26M21 17L24 26" stroke="#63401F" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'fountain') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <ellipse cx="16" cy="23.5" rx="11" ry="4.5" fill="#B8B2A6" stroke="#635F57" strokeWidth="1.4" />
        <ellipse cx="16" cy="22.5" rx="8.5" ry="3" fill="#57A9CF" />
        <rect x="13.5" y="12" width="5" height="10" fill="#B8B2A6" stroke="#635F57" strokeWidth="1.2" />
        <path d="M16 12C13 8 11 9.5 11 13M16 12C19 8 21 9.5 21 13" stroke="#9CE5FF" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'flower_arch') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M7 27V15C7 9 25 9 25 15V27" stroke="#539642" strokeWidth="4" strokeLinecap="round" />
        <circle cx="9.5" cy="13" r="2.2" fill="#F2728F" />
        <circle cx="16" cy="9.5" r="2.4" fill="#F7C948" />
        <circle cx="22.5" cy="13" r="2.2" fill="#F2728F" />
      </svg>
    );
  }
  if (type === 'gazebo') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M4 14L16 5L28 14H4Z" fill="#B94B38" stroke="#6B2B20" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M8 14V26M24 14V26M16 14V26" stroke="#FAF2E4" strokeWidth="2.4" />
        <rect x="6" y="25" width="20" height="3.5" rx="1" fill="#C49A6C" stroke="#6B4829" strokeWidth="1.2" />
      </svg>
    );
  }
  if (type === 'blossom_tree') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <rect x="13.8" y="18" width="4.4" height="9.5" rx="1" fill="#7A4F2C" stroke="#4A2E18" strokeWidth="1.2" />
        <circle cx="11.5" cy="14" r="5.5" fill="#F7B2C4" stroke="#B5657E" strokeWidth="1.1" />
        <circle cx="20.5" cy="14" r="5.5" fill="#F7B2C4" stroke="#B5657E" strokeWidth="1.1" />
        <circle cx="16" cy="10.5" r="6.2" fill="#FFC8D6" stroke="#B5657E" strokeWidth="1.1" />
      </svg>
    );
  }
  if (type === 'lantern_post') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path d="M16 28V11" stroke="#3B3E42" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="11.5" y="7" width="9" height="8" rx="2" fill="#FFD97D" stroke="#8C6214" strokeWidth="1.3" />
        <path d="M9.5 7.5L16 3.5L22.5 7.5H9.5Z" fill="#3B3E42" />
        <circle cx="16" cy="11" r="6" fill="#FFD166" opacity="0.25" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="16" y="13" width="10" height="7" rx="1.2" fill="#C9352B" stroke="#7A1C16" strokeWidth="1.3" />
      <rect x="7" y="8" width="9" height="12" rx="1.2" fill="#D44337" stroke="#7A1C16" strokeWidth="1.3" />
      <rect x="8.8" y="10" width="5.4" height="5" rx="0.8" fill="#CBE8FF" />
      <line x1="22.5" y1="8.5" x2="22.5" y2="13" stroke="#3B4046" strokeWidth="2" strokeLinecap="round" />
      <circle cx="11" cy="21" r="5.5" fill="#2A2D30" />
      <circle cx="11" cy="21" r="2.6" fill="#F0C238" />
      <circle cx="24" cy="22.5" r="3.6" fill="#2A2D30" />
      <circle cx="24" cy="22.5" r="1.6" fill="#F0C238" />
    </svg>
  );
}
