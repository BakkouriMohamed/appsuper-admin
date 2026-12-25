/** Décor de la page de connexion : un comptoir de café, une arche et la médina. */
export function CounterScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden className={className}>
      <defs>
        <pattern id="zellige" width="100" height="100" patternUnits="userSpaceOnUse">
          <path
            d="M50.0 20.0L58.8 28.8L71.2 28.8L71.2 41.2L80.0 50.0L71.2 58.8L71.2 71.2L58.8 71.2L50.0 80.0L41.2 71.2L28.8 71.2L28.8 58.8L20.0 50.0L28.8 41.2L28.8 28.8L41.2 28.8Z"
            fill="none"
            stroke="#2B7A62"
            strokeWidth="2"
          />
        </pattern>
        <pattern id="comptoir" width="72" height="72" y="740" patternUnits="userSpaceOnUse">
          <path
            d="M36.0 3.0L45.7 12.7L59.3 12.7L59.3 26.3L69.0 36.0L59.3 45.7L59.3 59.3L45.7 59.3L36.0 69.0L26.3 59.3L12.7 59.3L12.7 45.7L3.0 36.0L12.7 26.3L12.7 12.7L26.3 12.7Z"
            fill="#1F6650"
          />
          <path
            d="M36.0 21.0L40.4 25.4L46.6 25.4L46.6 31.6L51.0 36.0L46.6 40.4L46.6 46.6L40.4 46.6L36.0 51.0L31.6 46.6L25.4 46.6L25.4 40.4L21.0 36.0L25.4 31.6L25.4 25.4L31.6 25.4Z"
            fill="#F2B33D"
          />
          <path
            d="M0 -9L9 0L0 9L-9 0ZM72 -9L81 0L72 9L63 0ZM0 63L9 72L0 81L-9 72ZM72 63L81 72L72 81L63 72Z"
            fill="#FBF3E4"
          />
        </pattern>
        <clipPath id="arche">
          <path d="M420 690V430C380 170 600 90 800 90C1000 90 1220 170 1180 430V690Z" />
        </clipPath>
      </defs>
      <rect width="1600" height="900" fill="#1F6650" />
      <rect width="1600" height="900" fill="url(#zellige)" />
      <path
        d="M420 690V430C380 170 600 90 800 90C1000 90 1220 170 1180 430V690"
        fill="none"
        stroke="#174E3E"
        strokeWidth="56"
      />
      <path
        d="M420 690V430C380 170 600 90 800 90C1000 90 1220 170 1180 430V690"
        fill="#FBF3E4"
        stroke="#F2B33D"
        strokeWidth="26"
      />
      <g clipPath="url(#arche)">
        <circle cx="1092" cy="330" r="54" fill="#F2B33D" />
        <path
          d="M400 600L440 575V545H480V580H590V540H640V600H960V560H1010V525H1060V585H1100V550H1150V575H1200V700H400Z"
          fill="#E9DCC1"
        />
        <g transform="translate(112.5 -175) scale(1.25)">
          {" "}
          <path d="M300 700V470H352V700Z" fill="#3C8F75" />
          <path d="M294 470H358V458H294Z" fill="#2B7A62" />
          <path d="M312 458V424H340V458Z" fill="#3C8F75" />
          <path d="M308 424L326 396L344 424Z" fill="#2B7A62" />
          <circle cx="326" cy="390" r="5" fill="#F2B33D" />
          <path d="M318 520V500A8 8 0 0 1 334 500V520Z" fill="#174E3E" />
        </g>
        <path d="M400 700V625H480V645H620V665H980V635H1090V620H1200V700Z" fill="#2B7A62" />
        <rect x="448" y="640" width="11" height="17" fill="#F2B33D" rx="5" />
        <rect x="560" y="655" width="11" height="17" fill="#F2B33D" rx="5" />
        <rect x="580" y="655" width="11" height="17" fill="#F2B33D" rx="5" />
        <rect x="1030" y="650" width="11" height="17" fill="#F2B33D" rx="5" />
        <rect x="1112" y="640" width="11" height="17" fill="#F2B33D" rx="5" />
        <rect x="1132" y="640" width="11" height="17" fill="#F2B33D" rx="5" />
      </g>
      <g transform="translate(190 -68)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#174E3E" />
        <rect x="602" y="202" width="16" height="12" fill="#174E3E" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#2B7A62" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#174E3E" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#F2B33D" />
      </g>
      <g transform="translate(-480 -26)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#174E3E" />
        <rect x="602" y="202" width="16" height="12" fill="#D9962A" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#F2B33D" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#D9962A" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(-320 -106)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#174E3E" />
        <rect x="602" y="202" width="16" height="12" fill="#D9962A" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#F2B33D" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#D9962A" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(720 -96)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#174E3E" />
        <rect x="602" y="202" width="16" height="12" fill="#D9962A" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#F2B33D" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#D9962A" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(870 -6)">
        {" "}
        <rect x="608.5" y={-300} width="3" height="506" fill="#174E3E" />
        <rect x="602" y="202" width="16" height="12" fill="#D9962A" rx="3" />
        <path d="M568 254A42 42 0 0 1 652 254Z" fill="#F2B33D" />
        <path d="M618 213A42 42 0 0 1 652 254H632Q634 230 618 213Z" fill="#D9962A" />
        <path d="M597 254A13 13 0 0 0 623 254Z" fill="#FBF3E4" />
      </g>
      <g transform="translate(-60 -207) scale(1.3)">
        {" "}
        <rect x="86" y="452" width="128" height="12" fill="#F2B33D" rx="3" />
        <path d="M100 452V418H128V452Z" fill="#FBF3E4" />
        <rect x="98" y="410" width="32" height="9" fill="#D9962A" rx="3" />
        <path d="M138 452V426H164V452Z" fill="#3C8F75" />
        <rect x="136" y="418" width="30" height="9" fill="#174E3E" rx="3" />
        <path d="M176 452L172 428H206L202 452Z" fill="#D9962A" />
        <path d="M189 430Q164 412 170 386Q190 398 189 430Q188 394 210 380Q216 410 189 430Z" fill="#3C8F75" />
        <rect x="84" y="684" width="196" height="10" fill="#174E3E" rx="4" />
        <rect x="92" y="540" width="180" height="28" fill="#FBF3E4" rx="8" />
        <rect x="100" y="528" width="150" height="14" fill="#174E3E" rx="4" />
        <path d="M112 528V508H136V528Z" fill="#FFFFFF" />
        <path d="M146 528V508H170V528Z" fill="#FFFFFF" />
        <path d="M100 568H264V600H100Z" fill="#E9DCC1" />
        <rect x="100" y="600" width="48" height="84" fill="#FBF3E4" />
        <rect x="148" y="600" width="116" height="70" fill="#174E3E" />
        <rect x="100" y="668" width="172" height="18" fill="#FBF3E4" rx="5" />
        <circle cx="124" cy="634" r="13" fill="#F2B33D" />
        <path d="M124 634L130 627" fill="none" stroke="#174E3E" strokeWidth="3" strokeLinecap="round" />
        <rect x="186" y="600" width="34" height="14" fill="#D9962A" rx="3" />
        <rect x="196" y="614" width="14" height="10" fill="#F2B33D" rx="2" />
        <path d="M220 607H252" fill="none" stroke="#174E3E" strokeWidth="8" strokeLinecap="round" />
        <path d="M184 640H222V652A16 16 0 0 1 184 652Z" fill="#FFFFFF" />
        <path d="M203 626V638" fill="none" stroke="#D9962A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="238" cy="554" r="6" fill="#F2B33D" />
        <circle cx="218" cy="554" r="6" fill="#1F6650" />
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
          <path
            d="M396.0 595.0L403.9 602.9L415.1 602.9L415.1 614.1L423.0 622.0L415.1 629.9L415.1 641.1L403.9 641.1L396.0 649.0L388.1 641.1L376.9 641.1L376.9 629.9L369.0 622.0L376.9 614.1L376.9 602.9L388.1 602.9Z"
            fill="#1F6650"
          />
          <path
            d="M403.5 612.5A12 12 0 1 0 403.5 631.5"
            fill="none"
            stroke="#FBF3E4"
            strokeWidth="5.6"
            strokeLinecap="round"
          />
          <circle cx="409" cy="622" r="3.8" fill="#F2B33D" />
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
          <rect x="548" y="484" width="112" height="204" fill="#174E3E" rx="18" />
          <rect x="555" y="491" width="98" height="190" fill="#FBF3E4" rx="12" />
          <rect x="588" y="497" width="32" height="6" fill="#174E3E" rx="3" />
          <rect x="565" y="514" width="78" height="62" fill="#1F6650" rx="8" />
          <rect x="573" y="522" width="34" height="5" fill="#FBF3E4" rx="2" />
          <circle cx="577" cy="542" r="6" fill="#F2B33D" />
          <circle cx="595" cy="542" r="6" fill="#F2B33D" />
          <circle cx="613" cy="542" r="6" fill="#F2B33D" />
          <circle cx="631" cy="542" r="6" fill="#F2B33D" />
          <circle cx="577" cy="560" r="6" fill="#F2B33D" />
          <circle cx="595" cy="560" r="6" fill="#F2B33D" />
          <circle cx="613" cy="560" r="6" fill="#2B7A62" />
          <circle cx="631" cy="560" r="6" fill="#2B7A62" />
          <rect x="565" y="586" width="78" height="26" fill="#F2B33D" rx="8" />
          <path
            d="M604 592V606M597 599H611"
            fill="none"
            stroke="#174E3E"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="565" y="622" width="78" height="8" fill="#E9DCC1" rx="4" />
          <rect x="565" y="638" width="52" height="8" fill="#E9DCC1" rx="4" />
        </g>
        <g transform="rotate(-12 540 650)">
          <rect x="484" y="618" width="112" height="70" fill="#D9962A" rx="9" />
          <rect x="484" y="614" width="112" height="70" fill="#F2B33D" rx="9" />
          <path
            d="M570.0 632.0L575.0 637.0L582.0 637.0L582.0 644.0L587.0 649.0L582.0 654.0L582.0 661.0L575.0 661.0L570.0 666.0L565.0 661.0L558.0 661.0L558.0 654.0L553.0 649.0L558.0 644.0L558.0 637.0L565.0 637.0Z"
            fill="#1F6650"
          />
          <rect x="496" y="628" width="38" height="6" fill="#174E3E" rx="3" />
          <rect x="496" y="662" width="24" height="5" fill="#174E3E" rx="2" />
        </g>
        <path
          d="M520 588A22 22 0 0 0 498 594M520 572A38 38 0 0 0 487 581"
          fill="none"
          stroke="#F2B33D"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <path d="M1350 690L1344 630H1390L1384 690Z" fill="#FBF3E4" />
      <path d="M1351 682L1347 646H1387L1383 682Z" fill="#D9962A" />
      <path d="M1368 648Q1352 630 1362 612Q1378 626 1368 648Z" fill="#3C8F75" />
      <path d="M1410 690L1404 630H1450L1444 690Z" fill="#FBF3E4" />
      <path d="M1411 682L1407 646H1447L1443 682Z" fill="#D9962A" />
      <path d="M1428 648Q1412 630 1422 612Q1438 626 1428 648Z" fill="#3C8F75" />
      <path d="M1492 690L1482 620H1562L1552 690Z" fill="#D9962A" />
      <rect x="1476" y="608" width="92" height="16" fill="#F2B33D" rx="4" />
      <path
        d="M1522 608Q1452 560 1466 478Q1524 516 1522 608Q1506 500 1536 420Q1572 510 1522 608Q1530 540 1590 500Q1598 572 1522 608Z"
        fill="#3C8F75"
      />
      <rect x="0" y="690" width="1600" height="26" fill="#FBF3E4" />
      <rect x="0" y="716" width="1600" height="8" fill="#E9DCC1" />
      <rect x="0" y="724" width="1600" height="176" fill="#174E3E" />
      <rect x="0" y="740" width="1600" height="144" fill="url(#comptoir)" />
      <rect x="0" y="884" width="1600" height="16" fill="#F2B33D" />
    </svg>
  );
}
