/** Décor de la page de connexion : un comptoir de café, une arche et la médina. */
export function CounterScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 -70 1600 850" preserveAspectRatio="xMidYMax slice" aria-hidden className={className}>
      <defs>
        <pattern id="zellige" width="100" height="100" patternUnits="userSpaceOnUse">
          <path
            d="M50.0 20.0L58.8 28.8L71.2 28.8L71.2 41.2L80.0 50.0L71.2 58.8L71.2 71.2L58.8 71.2L50.0 80.0L41.2 71.2L28.8 71.2L28.8 58.8L20.0 50.0L28.8 41.2L28.8 28.8L41.2 28.8Z"
            fill="none"
            stroke="#1D694E"
            strokeWidth="2"
          />
        </pattern>

        <clipPath id="arche">
          <path d="M420 690V430C380 170 600 90 800 90C1000 90 1220 170 1180 430V690Z" />
        </clipPath>
      </defs>
      <rect y="-100" width="1600" height="1000" fill="#11553C" />
      <rect y="-100" width="1600" height="1000" fill="url(#zellige)" />
      <path
        d="M420 690V430C380 170 600 90 800 90C1000 90 1220 170 1180 430V690"
        fill="none"
        stroke="#0B3F2C"
        strokeWidth="56"
      />
      <path
        d="M420 690V430C380 170 600 90 800 90C1000 90 1220 170 1180 430V690"
        fill="#FBF3E4"
        stroke="#E39A3F"
        strokeWidth="26"
      />
      <g clipPath="url(#arche)">
        <circle cx="1092" cy="330" r="54" fill="#E39A3F" />
        <path
          d="M400 600L440 575V545H480V580H590V540H640V600H960V560H1010V525H1060V585H1100V550H1150V575H1200V700H400Z"
          fill="#E9DCC1"
        />
        <g transform="translate(112.5 -175) scale(1.25)">
          {" "}
          <path d="M300 700V470H352V700Z" fill="#2F8063" />
          <path d="M294 470H358V458H294Z" fill="#1D694E" />
          <path d="M312 458V424H340V458Z" fill="#2F8063" />
          <path d="M308 424L326 396L344 424Z" fill="#1D694E" />
          <circle cx="326" cy="390" r="5" fill="#E39A3F" />
          <path d="M318 520V500A8 8 0 0 1 334 500V520Z" fill="#0B3F2C" />
        </g>
        <path d="M400 700V625H480V645H620V665H980V635H1090V620H1200V700Z" fill="#1D694E" />
        <rect x="448" y="640" width="11" height="17" fill="#E39A3F" rx="5" />
        <rect x="560" y="655" width="11" height="17" fill="#E39A3F" rx="5" />
        <rect x="580" y="655" width="11" height="17" fill="#E39A3F" rx="5" />
        <rect x="1030" y="650" width="11" height="17" fill="#E39A3F" rx="5" />
        <rect x="1112" y="640" width="11" height="17" fill="#E39A3F" rx="5" />
        <rect x="1132" y="640" width="11" height="17" fill="#E39A3F" rx="5" />
      </g>

      <g transform="translate(-480 -26)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#0B3F2C" />
        <rect x="602" y="202" width="16" height="12" fill="#C27121" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#E39A3F" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#C27121" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(-320 -106)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#0B3F2C" />
        <rect x="602" y="202" width="16" height="12" fill="#C27121" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#E39A3F" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#C27121" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(720 -96)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#0B3F2C" />
        <rect x="602" y="202" width="16" height="12" fill="#C27121" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#E39A3F" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#C27121" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(870 -6)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#0B3F2C" />
        <rect x="602" y="202" width="16" height="12" fill="#C27121" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#E39A3F" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#C27121" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(-60 -207) scale(1.3)">
        {" "}
        <rect x="86" y="452" width="128" height="12" fill="#E39A3F" rx="3" />
        <path d="M100 452V418H128V452Z" fill="#FBF3E4" />
        <rect x="98" y="410" width="32" height="9" fill="#C27121" rx="3" />
        <path d="M138 452V426H164V452Z" fill="#2F8063" />
        <rect x="136" y="418" width="30" height="9" fill="#0B3F2C" rx="3" />
        <path d="M176 452L172 428H206L202 452Z" fill="#C27121" />
        <path d="M189 430Q164 412 170 386Q190 398 189 430Q188 394 210 380Q216 410 189 430Z" fill="#2F8063" />
        <rect x="84" y="684" width="196" height="10" fill="#0B3F2C" rx="4" />
        <rect x="92" y="540" width="180" height="28" fill="#FBF3E4" rx="8" />
        <rect x="100" y="528" width="150" height="14" fill="#0B3F2C" rx="4" />
        <path d="M112 528V508H136V528Z" fill="#FFFFFF" />
        <path d="M146 528V508H170V528Z" fill="#FFFFFF" />
        <path d="M100 568H264V600H100Z" fill="#E9DCC1" />
        <rect x="100" y="600" width="48" height="84" fill="#FBF3E4" />
        <rect x="148" y="600" width="116" height="70" fill="#0B3F2C" />
        <rect x="100" y="668" width="172" height="18" fill="#FBF3E4" rx="5" />
        <circle cx="124" cy="634" r="13" fill="#E39A3F" />
        <path d="M124 634L130 627" fill="none" stroke="#0B3F2C" strokeWidth="3" strokeLinecap="round" />
        <rect x="186" y="600" width="34" height="14" fill="#C27121" rx="3" />
        <rect x="196" y="614" width="14" height="10" fill="#E39A3F" rx="2" />
        <path d="M220 607H252" fill="none" stroke="#0B3F2C" strokeWidth="8" strokeLinecap="round" />
        <path d="M184 640H222V652A16 16 0 0 1 184 652Z" fill="#FFFFFF" />
        <path d="M203 626V638" fill="none" stroke="#C27121" strokeWidth="3" strokeLinecap="round" />
        <circle cx="238" cy="554" r="6" fill="#E39A3F" />
        <circle cx="218" cy="554" r="6" fill="#11553C" />
      </g>
      <g transform="translate(-10 0)">
        {" "}
        <g>
          <path d="M336 690Q336 680 348 680H476Q488 680 488 690Z" fill="#E9DCC1" />
          <path
            d="M466 592H482A26 26 0 0 1 482 644H456"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path d="M344 572H472V610A60 70 0 0 1 432 680H384A60 70 0 0 1 344 610Z" fill="#FFFFFF" />
          <path d="M446 572H472V610A60 70 0 0 1 432 680H412Q446 660 446 600Z" fill="#E9DCC1" />
          <g transform="translate(364 592) scale(0.6)">
            <path
              d="M66.29 3.32C31.28 1.06 5.84 24.56 5.84 54.05C5.84 68.80 13.13 82.41 24.15 89.22C16.69 69.12 23.34 59.89 37.44 45.95C51.05 32.66 60.94 22.61 66.29 3.32Z"
              fill="#11553C"
            />
            <path
              d="M38.25 52.27C53.16 38.33 61.26 28.61 68.72 11.10C70.50 6.89 72.12 5.11 75.20 5.11C83.31 5.43 94.16 14.02 94.16 22.77C94.16 29.09 88.01 33.47 80.71 36.71C70.18 41.57 53.16 45.14 38.25 52.27Z"
              fill="#C27121"
            />
            <path
              d="M25.12 79.17C25.12 64.91 37.76 54.70 55.27 54.70C66.13 54.70 76.66 59.40 87.19 63.61C93.68 66.21 95.30 68.64 92.87 72.53C82.33 88.25 65.32 97.00 48.78 97.00C42.30 97.00 35.33 95.06 30.79 92.62C27.23 90.52 25.12 85.01 25.12 79.17Z"
              fill="#4A2010"
            />
          </g>
        </g>
        <path
          d="M384 552C370 534 398 524 384 502"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M420 552C406 530 436 518 420 488"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.9"
        />
      </g>
      <g transform="translate(570 -69) scale(1.1)">
        {" "}
        <g transform="rotate(7 590 590)">
          <rect x="548" y="484" width="112" height="204" fill="#0B3F2C" rx="18" />
          <rect x="555" y="491" width="98" height="190" fill="#FBF3E4" rx="12" />
          <rect x="588" y="497" width="32" height="6" fill="#0B3F2C" rx="3" />
          <rect x="565" y="514" width="78" height="62" fill="#11553C" rx="8" />
          <rect x="573" y="522" width="34" height="5" fill="#FBF3E4" rx="2" />
          <circle cx="577" cy="542" r="6" fill="#E39A3F" />
          <circle cx="595" cy="542" r="6" fill="#E39A3F" />
          <circle cx="613" cy="542" r="6" fill="#E39A3F" />
          <circle cx="631" cy="542" r="6" fill="#E39A3F" />
          <circle cx="577" cy="560" r="6" fill="#E39A3F" />
          <circle cx="595" cy="560" r="6" fill="#E39A3F" />
          <circle cx="613" cy="560" r="6" fill="#1D694E" />
          <circle cx="631" cy="560" r="6" fill="#1D694E" />
          <rect x="565" y="586" width="78" height="26" fill="#E39A3F" rx="8" />
          <path
            d="M604 592V606M597 599H611"
            fill="none"
            stroke="#0B3F2C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="565" y="622" width="78" height="8" fill="#E9DCC1" rx="4" />
          <rect x="565" y="638" width="52" height="8" fill="#E9DCC1" rx="4" />
        </g>
        <g transform="rotate(-12 540 650)">
          <rect x="484" y="618" width="112" height="70" fill="#C27121" rx="9" />
          <rect x="484" y="614" width="112" height="70" fill="#E39A3F" rx="9" />
          <g transform="translate(551 630) scale(0.38)">
            <path
              d="M66.29 3.32C31.28 1.06 5.84 24.56 5.84 54.05C5.84 68.80 13.13 82.41 24.15 89.22C16.69 69.12 23.34 59.89 37.44 45.95C51.05 32.66 60.94 22.61 66.29 3.32Z"
              fill="#11553C"
            />
            <path
              d="M38.25 52.27C53.16 38.33 61.26 28.61 68.72 11.10C70.50 6.89 72.12 5.11 75.20 5.11C83.31 5.43 94.16 14.02 94.16 22.77C94.16 29.09 88.01 33.47 80.71 36.71C70.18 41.57 53.16 45.14 38.25 52.27Z"
              fill="#FBF3E4"
            />
            <path
              d="M25.12 79.17C25.12 64.91 37.76 54.70 55.27 54.70C66.13 54.70 76.66 59.40 87.19 63.61C93.68 66.21 95.30 68.64 92.87 72.53C82.33 88.25 65.32 97.00 48.78 97.00C42.30 97.00 35.33 95.06 30.79 92.62C27.23 90.52 25.12 85.01 25.12 79.17Z"
              fill="#4A2010"
            />
          </g>
          <rect x="496" y="628" width="38" height="6" fill="#0B3F2C" rx="3" />
          <rect x="496" y="662" width="24" height="5" fill="#0B3F2C" rx="2" />
        </g>
        <path
          d="M520 588A22 22 0 0 0 498 594M520 572A38 38 0 0 0 487 581"
          fill="none"
          stroke="#E39A3F"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <path d="M1350 690L1344 630H1390L1384 690Z" fill="#FBF3E4" />
      <path d="M1351 682L1347 646H1387L1383 682Z" fill="#C27121" />
      <path d="M1368 648Q1352 630 1362 612Q1378 626 1368 648Z" fill="#2F8063" />
      <path d="M1410 690L1404 630H1450L1444 690Z" fill="#FBF3E4" />
      <path d="M1411 682L1407 646H1447L1443 682Z" fill="#C27121" />
      <path d="M1428 648Q1412 630 1422 612Q1438 626 1428 648Z" fill="#2F8063" />
      <path d="M1492 690L1482 620H1562L1552 690Z" fill="#C27121" />
      <rect x="1476" y="608" width="92" height="16" fill="#E39A3F" rx="4" />
      <path
        d="M1522 608Q1452 560 1466 478Q1524 516 1522 608Q1506 500 1536 420Q1572 510 1522 608Q1530 540 1590 500Q1598 572 1522 608Z"
        fill="#2F8063"
      />
      <rect x="0" y="690" width="1600" height="26" fill="#FBF3E4" />
      <rect x="0" y="716" width="1600" height="8" fill="#E9DCC1" />
      <rect x="0" y="724" width="1600" height="176" fill="#0B3F2C" />
    </svg>
  );
}
