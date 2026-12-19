const baseProps = { "aria-hidden": true, focusable: "false" };

export function ArrowLeft({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M19 12H5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M12 19L5 12L12 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function Calendar({ className, ...props }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <rect x="2.25" y="3.74994" width="13.5" height="11.25" rx="1.5" strokeWidth="1.125" stroke="currentColor"/>
      <path d="M3 7.49994H15C15.4142 7.49994 15.75 7.16415 15.75 6.74994V5.24994C15.75 4.42151 15.0784 3.74994 14.25 3.74994H3.75C2.92157 3.74994 2.25 4.42151 2.25 5.24994V6.74994C2.25 7.16415 2.58579 7.49994 3 7.49994Z" strokeWidth="1.125" stroke="currentColor"/>
      <path d="M5.24997 3.00006V4.50006" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M12.75 3.00006V4.50006" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M4.5 9.75006H6" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M12 9.75006H13.5" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M8.25003 9.75006H9.75003" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M4.5 12.0001H6" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M12 12.0001H13.5" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M8.25003 12.0001H9.75003" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function Check({ className, ...props }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M5.83334 10.8334L9.16668 13.3334L14.1667 6.66669" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function ChevronDown({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M6 9L12 15L18 9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function ChevronLeft({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M15 6L9 12L15 18" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function ChevronRight({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M9 6L15 12L9 18" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function Clock({ className, ...props }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <circle cx="8.99999" cy="9" r="6" strokeWidth="1.125" stroke="currentColor"/>
      <path d="M8.99999 5.25V8.97285C8.99999 8.99039 9.00615 9.00738 9.01738 9.02086L10.875 11.25" strokeWidth="1.125" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function Close({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M7 17L17 7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M7 7L17 17" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function CompleteBadge({ className, ...props }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <rect width="28" height="28" fill="#99ADFF"/>
      <rect x="5" y="5" width="18" height="18" rx="3" strokeWidth="1.5" stroke="#1C3082"/>
      <path d="M9 15L13 18L19 10" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#1C3082"/>
    </svg>
  );
}

export function Edit({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M18.5 2.49998C18.8978 2.10216 19.4374 1.87866 20 1.87866C20.5626 1.87866 21.1022 2.10216 21.5 2.49998C21.8978 2.89781 22.1213 3.43737 22.1213 3.99998C22.1213 4.56259 21.8978 5.10216 21.5 5.49998L12 15L8 16L9 12L18.5 2.49998Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function PendingBadge({ className, ...props }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <rect width="28" height="28" fill="#FFB1B5"/>
      <rect x="5" y="5" width="18" height="18" rx="3" strokeWidth="1.5" stroke="#B3282D"/>
      <path d="M9 9L19 19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B3282D"/>
      <path d="M19 9L9 19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B3282D"/>
    </svg>
  );
}

export function Plus({ className, ...props }) {
  return (
    <svg
      width="33"
      height="33"
      viewBox="0 0 33 33"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M6.77725 16.5H26.2227" strokeWidth="2.0625" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M16.5 6.77733V26.2228" strokeWidth="2.0625" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function Ring({ className, ...props }) {
  return (
    <svg
      width="88"
      height="88"
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M88 44C88 68.3005 68.3005 88 44 88C19.6995 88 0 68.3005 0 44C0 19.6995 19.6995 0 44 0C68.3005 0 88 19.6995 88 44ZM18.8175 44C18.8175 57.9079 30.0921 69.1825 44 69.1825C57.9079 69.1825 69.1825 57.9079 69.1825 44C69.1825 30.0921 57.9079 18.8175 44 18.8175C30.0921 18.8175 18.8175 30.0921 18.8175 44Z" fill="currentColor"/>
    </svg>
  );
}

export function Search({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <circle cx="11.5" cy="11.5" r="7.5" strokeWidth="1.5" stroke="currentColor"/>
      <path d="M17 17L20 20" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function Trash({ className, ...props }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M3 6H5H21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M10 11V17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M14 11V17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

export function ZigzagA({ className, ...props }) {
  return (
    <svg
      width="141"
      height="84"
      viewBox="0 0 141 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M116.7 27.7636L139.953 5.64483L135.805 1.28489L116.912 19.2564L98.5951 1.21049e-05L76.7954 20.7364L60.5519 3.65995L38.7522 24.3963L22.1631 6.95657L1.41374e-05 28.0386L4.14729 32.3985L21.9504 15.4638L38.5395 32.9036L60.3392 12.1672L76.5827 29.2436L98.3824 8.50723L116.7 27.7636ZM116.983 44.7958L140.236 22.677L136.089 18.3171L117.196 36.2886L98.8787 17.0322L77.079 37.7685L60.8355 20.6921L39.0358 41.4285L22.4467 23.9887L0.283617 45.0707L4.43089 49.4307L22.234 32.4959L38.8231 49.9357L60.6228 29.1993L76.8663 46.2758L98.666 25.5394L116.983 44.7958ZM140.52 39.7091L117.267 61.828L98.9496 42.5715L77.1499 63.3079L60.9064 46.2315L39.1067 66.9679L22.5176 49.5281L4.7145 66.4628L0.567221 62.1029L22.7303 41.0209L39.3194 58.4606L61.1191 37.7243L77.3626 54.8007L99.1623 34.0643L117.479 53.3207L136.372 35.3492L140.52 39.7091ZM117.55 78.8601L140.803 56.7413L136.656 52.3814L117.763 70.3529L99.4459 51.0965L77.6462 71.8329L61.4027 54.7564L39.603 75.4928L23.0139 58.053L0.850824 79.135L4.9981 83.495L22.8012 66.5603L39.3903 84L61.19 63.2636L77.4335 80.3401L99.2332 59.6037L117.55 78.8601Z" fillRule="evenodd" clipRule="evenodd" fill="currentColor"/>
    </svg>
  );
}

export function ZigzagB({ className, ...props }) {
  return (
    <svg
      width="141"
      height="84"
      viewBox="0 0 141 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...baseProps}
      {...props}
    >
      <path d="M116.7 27.7636L139.953 5.64481L135.805 1.28486L116.912 19.2564L98.5951 -1.85011e-05L76.7954 20.7364L60.5519 3.65992L38.7522 24.3963L22.1631 6.95654L1.41374e-05 28.0385L4.14729 32.3985L21.9504 15.4638L38.5395 32.9035L60.3392 12.1671L76.5827 29.2436L98.3824 8.5072L116.7 27.7636ZM116.983 44.7958L140.236 22.677L136.089 18.317L117.196 36.2886L98.8787 17.0321L77.079 37.7685L60.8355 20.6921L39.0358 41.4285L22.4467 23.9887L0.283618 45.0707L4.4309 49.4306L22.234 32.4959L38.8231 49.9357L60.6228 29.1993L76.8663 46.2758L98.666 25.5394L116.983 44.7958ZM140.52 39.7091L117.267 61.8279L98.9496 42.5715L77.1499 63.3079L60.9064 46.2315L39.1067 66.9679L22.5176 49.5281L4.7145 66.4628L0.567221 62.1029L22.7303 41.0209L39.3194 58.4606L61.1191 37.7243L77.3626 54.8007L99.1623 34.0643L117.479 53.3207L136.373 35.3492L140.52 39.7091ZM117.55 78.8601L140.803 56.7413L136.656 52.3814L117.763 70.3529L99.4459 51.0965L77.6462 71.8329L61.4027 54.7564L39.603 75.4928L23.0139 58.053L0.850824 79.135L4.9981 83.495L22.8012 66.5603L39.3903 84L61.19 63.2636L77.4335 80.3401L99.2333 59.6037L117.55 78.8601Z" fillRule="evenodd" clipRule="evenodd" fill="currentColor"/>
    </svg>
  );
}
