import type { SVGProps } from 'react';

type ArtProps = SVGProps<SVGSVGElement>;

const base = (props: ArtProps) => ({
  viewBox: '0 0 120 120',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true as const,
  ...props
});

export function DrawArt(props: ArtProps) {
  return (
    <svg {...base(props)}>
      <circle cx="60" cy="62" r="46" fill="#FFFFFF" opacity=".45" />
      <path
        d="M60 27C36 27 20 45 22 66C24 87 43 98 59 92C67 89 62 81 66 75C71 68 85 77 96 63C105 49 86 27 60 27Z"
        fill="#FFFDF7"
        stroke="#5B453F"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="39" cy="52" r="6.5" fill="#FF8B73" />
      <circle cx="55" cy="41" r="6.5" fill="#FFD166" />
      <circle cx="74" cy="44" r="6.5" fill="#7FD8C0" />
      <circle cx="88" cy="59" r="6" fill="#72C2F2" />
      <circle cx="42" cy="76" r="7" fill="#FFD9CF" stroke="#5B453F" strokeWidth="3.5" />
      <path d="M74 86L102 101" stroke="#E3A76F" strokeWidth="9" strokeLinecap="round" />
      <path d="M64 81L78 89" stroke="#5B453F" strokeWidth="9" strokeLinecap="round" />
      <circle cx="62" cy="80" r="5.5" fill="#FF8B73" />
      <path d="M99 16l3.2 7.8 7.8 3.2-7.8 3.2-3.2 7.8-3.2-7.8-7.8-3.2 7.8-3.2L99 16Z" fill="#FFD166" />
      <path d="M18 86l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#FFB39E" />
    </svg>
  );
}

export function PetArt(props: ArtProps) {
  return (
    <svg {...base(props)}>
      <circle cx="60" cy="60" r="46" fill="#FFFFFF" opacity=".45" />
      <ellipse cx="37" cy="54" rx="9.5" ry="13.5" transform="rotate(-24 37 54)" fill="#FFFDF7" stroke="#5B453F" strokeWidth="4" />
      <ellipse cx="52" cy="38" rx="9.5" ry="13.5" transform="rotate(-8 52 38)" fill="#FFFDF7" stroke="#5B453F" strokeWidth="4" />
      <ellipse cx="68" cy="38" rx="9.5" ry="13.5" transform="rotate(8 68 38)" fill="#FFFDF7" stroke="#5B453F" strokeWidth="4" />
      <ellipse cx="83" cy="54" rx="9.5" ry="13.5" transform="rotate(24 83 54)" fill="#FFFDF7" stroke="#5B453F" strokeWidth="4" />
      <path
        d="M60 63C45 63 35 74 39 86C43 97 53 92 60 92C67 92 77 97 81 86C85 74 75 63 60 63Z"
        fill="#FFFDF7"
        stroke="#5B453F"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M60 87C52 80 50 74 55 71C58 69 60 72 60 73C60 72 62 69 65 71C70 74 68 80 60 87Z" fill="#FF8B73" />
      <circle cx="52" cy="40" r="3.2" fill="#FFD166" />
      <circle cx="68" cy="40" r="3.2" fill="#FFD166" />
      <circle cx="37" cy="56" r="3.2" fill="#7FD8C0" />
      <circle cx="83" cy="56" r="3.2" fill="#7FD8C0" />
      <path d="M96 22c-5-5-11-3-11 3 0 5 7 9 11 13 4-4 11-8 11-13 0-6-6-8-11-3Z" fill="#FF8B73" />
      <path d="M18 28l2.6 6.4 6.4 2.6-6.4 2.6L18 46l-2.6-6.4L9 37l6.4-2.6L18 28Z" fill="#FFD166" />
    </svg>
  );
}

export function AdventureArt(props: ArtProps) {
  return (
    <svg {...base(props)}>
      <circle cx="60" cy="58" r="46" fill="#FFFFFF" opacity=".45" />
      <circle cx="22" cy="92" r="10" fill="#FFFDF7" opacity=".95" />
      <circle cx="32" cy="95" r="7" fill="#FFFDF7" opacity=".95" />
      <circle cx="100" cy="34" r="8" fill="#FFFDF7" opacity=".95" />
      <circle cx="107" cy="38" r="5.5" fill="#FFFDF7" opacity=".95" />
      <path
        d="M60 10C82 10 98 26 96 46C94 62 79 72 68 82L52 82C41 72 26 62 24 46C22 26 38 10 60 10Z"
        fill="#72C2F2"
        stroke="#5B453F"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M60 10C73 28 73 64 60 82C47 64 47 28 60 10Z"
        fill="#FFD166"
        stroke="#5B453F"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M33 34C38 26 46 20 51 19" stroke="#FFFDF7" strokeWidth="4" strokeLinecap="round" opacity=".8" />
      <path d="M52 82L51 92M68 82L69 92" stroke="#5B453F" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="47" y="89" width="26" height="19" rx="6" fill="#E3A76F" stroke="#5B453F" strokeWidth="4" />
      <path d="M53 94V103M60 94V103M67 94V103" stroke="#8F5F3B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M100 70l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6 2.6-6.4Z" fill="#FFD166" />
      <path d="M17 48l2.2 5.4 5.4 2.2-5.4 2.2L17 63.2l-2.2-5.4-5.4-2.2 5.4-2.2L17 48Z" fill="#FF8B73" />
    </svg>
  );
}

export function StoryArt(props: ArtProps) {
  return (
    <svg {...base(props)}>
      <circle cx="60" cy="62" r="46" fill="#FFFFFF" opacity=".45" />
      <path d="M76 22A18 18 0 1 0 93 48A14 14 0 1 1 76 22Z" fill="#FFD166" stroke="#5B453F" strokeWidth="4" strokeLinejoin="round" />
      <path d="M40 22l3.4 8.2 8.2 3.4-8.2 3.4L40 45.2l-3.4-8.2L28.4 33.6l8.2-3.4L40 22Z" fill="#FF8B73" />
      <circle cx="57" cy="48" r="4.5" fill="#72C2F2" />
      <circle cx="24" cy="54" r="3.5" fill="#B9A4F2" />
      <path d="M12 82C28 72 45 72 60 80L60 103C45 95 28 95 12 103V82Z" fill="#FFFDF7" stroke="#5B453F" strokeWidth="4" strokeLinejoin="round" />
      <path d="M108 82C92 72 75 72 60 80L60 103C75 95 92 95 108 103V82Z" fill="#FFFDF7" stroke="#5B453F" strokeWidth="4" strokeLinejoin="round" />
      <path d="M22 86C32 82 40 82 48 85M22 93C32 89 40 89 48 92M72 85C80 82 88 82 98 86M72 92C80 89 88 89 98 93" stroke="#E7C9B5" strokeWidth="3" strokeLinecap="round" />
      <path d="M100 96L105 102L100 113L95 102L100 96Z" fill="#FF8B73" />
    </svg>
  );
}
