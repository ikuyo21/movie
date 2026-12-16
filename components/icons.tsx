import type { SVGProps } from 'react';

type Props = SVGProps<SVGSVGElement>;

/** Hidden from screen readers: the button or the text beside an icon names it. */
function Icon({ children, ...props }: Props) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      {children}
    </svg>
  );
}

export const PlayIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M6 3.5v17L20.5 12z" />
  </Icon>
);

export const PauseIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M5 4h5v16H5zM14 4h5v16h-5z" />
  </Icon>
);

export const SearchIcon = (p: Props) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M10.5 3a7.5 7.5 0 1 0 4.55 13.46l4.24 4.24 1.41-1.41-4.24-4.24A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z"
    />
  </Icon>
);

export const CloseIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m5.6 4.2 6.4 6.4 6.4-6.4 1.4 1.4-6.4 6.4 6.4 6.4-1.4 1.4-6.4-6.4-6.4 6.4-1.4-1.4 6.4-6.4-6.4-6.4z" />
  </Icon>
);

export const HomeIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 3 3 10.2V21h6.5v-6h5v6H21V10.2z" />
  </Icon>
);

/** One frame of film with its perforations. */
export const FilmIcon = (p: Props) => (
  <Icon {...p}>
    <path
      fillRule="evenodd"
      d="M3 4h18v16H3zm2 2v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2zM17 6v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2zM9 7v10h6V7z"
    />
  </Icon>
);

/** Frames stacked one behind the other: several parts, one story. */
export const SeriesIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M7 3h14v11h-2V5H7zM4.500 6.500h12v11h-2v-9h-10zM2 10h12v11H2z" />
  </Icon>
);

/** A flip book, the simplest way to make drawings move. */
export const AnimeIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 4h2v16H3zM7 4h5v16H7zM14 4.200l5.400 1.200-3.300 14.800-2.100-.470zM20.700 8.200 22.500 9l-4.700 11.300-1-.4z" />
  </Icon>
);

export const SaveIcon = (p: Props) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M5 3h14v18l-7-5-7 5zm2 2v12.110l5-3.570 5 3.570V5z" />
  </Icon>
);

export const SavedIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M5 3h14v18l-7-5-7 5z" />
  </Icon>
);

export const PreviousIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m15.500 4 1.500 1.500L10.500 12l6.500 6.500-1.500 1.500-8-8z" />
  </Icon>
);

export const NextIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M8.500 4 7 5.500 13.500 12 7 18.500 8.500 20l8-8z" />
  </Icon>
);

export const DownIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m4 8.500 1.500-1.500L12 13.500 18.500 7 20 8.500l-8 8z" />
  </Icon>
);

export const CheckIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m9.500 18.500-6-6L5 11l4.500 4.500L19 6l1.500 1.500z" />
  </Icon>
);

export const SoundIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 9h4l5-5v16l-5-5H3zM15 8.300a5 5 0 0 1 0 7.400V13a2 2 0 0 0 0-2zM15 4.300a8.500 8.500 0 0 1 0 15.400v-2.300a6.400 6.400 0 0 0 0-10.800z" />
  </Icon>
);

export const MutedIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 9h4l5-5v16l-5-5H3zM15.400 8.300l2.100 2.100 2.100-2.100 1.400 1.400-2.100 2.100 2.100 2.100-1.400 1.400-2.100-2.100-2.100 2.100-1.400-1.400 2.100-2.100-2.100-2.100z" />
  </Icon>
);

export const CaptionsIcon = (p: Props) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M2 4h20v14h-9l-5 4v-4H2zm4 5v2h5V9zm7 0v2h5V9zm-7 4v2h3v-2zm5 0v2h7v-2z" />
  </Icon>
);

/** Two sliders, for picture quality and speed. */
export const SettingsIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 6h8V4h3v6h-3V8H3zM16 6h5v2h-5zM3 16h3v-2h3v6H6v-2H3zM11 16h10v2H11z" />
  </Icon>
);

export const FullscreenIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z" />
  </Icon>
);

export const LeaveFullscreenIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M8 3h2v7H3V8h5zM14 3h2v5h5v2h-7zM3 14h7v7H8v-5H3zM14 14h7v2h-5v5h-2z" />
  </Icon>
);

/** A small picture floating over a large one. */
export const FloatIcon = (p: Props) => (
  <Icon {...p}>
    <path fillRule="evenodd" d="M2 4h20v7h-2V6H4v12h6v2H2zM12 13h10v7H12z" />
  </Icon>
);

export const ReplayIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" />
  </Icon>
);

/** Two arrowheads, pointing the way the film jumps. */
export const BackIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 5v14L2.500 12zM22 5v14l-9.500-7z" />
  </Icon>
);

export const ForwardIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 5v14l9.500-7zM2 5v14l9.500-7z" />
  </Icon>
);

/** Straight to the next part. */
export const SkipIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M4 4v16l12-8zM17 4h3v16h-3z" />
  </Icon>
);

export const OrderIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M7 3h2v13.200l2.600-2.600L13 15l-5 5-5-5 1.400-1.400L7 16.200zM15 5h6v2h-6zM15 10h5v2h-5zM15 15h3v2h-3z" />
  </Icon>
);

export const ListIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 5h5v4H3zM10 6h11v2H10zM3 11h5v4H3zM10 12h11v2H10zM3 17h5v4H3zM10 18h11v2H10z" />
  </Icon>
);

export const GridIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z" />
  </Icon>
);
