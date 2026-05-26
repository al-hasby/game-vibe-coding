import { Character, Enemy, Item, StoryNode } from '../types';

export const INITIAL_PARTY: Character[] = [
  {
    name: 'LUCA',
    maxHp: 120,
    hp: 120,
    maxMp: 60,
    mp: 60,
    atk: 18,
    def: 10,
    speed: 12,
    emotion: 'NEUTRAL',
    skills: [
      {
        id: 'luca_slash',
        name: 'Tebasan Sunyi (Slash)',
        cost: 10,
        description: 'Menyerang musuh dengan goresan pensil tajam.',
        target: 'ENEMY',
        effect: (user, target) => {
          let factor = 1.0;
          if (user.emotion === 'ANGRY') factor = 1.3;
          let damage = Math.max(5, Math.floor((user.atk * 2.2 - target.def) * factor));
          target.hp = Math.max(0, target.hp - damage);
          return { damage, heal: 0, message: `${user.name} mengayunkan ayunan sunyi kepada ${target.name}. Memberikan ${damage} kerusakan!` };
        }
      },
      {
        id: 'luca_sad_poem',
        name: 'Puisi Kelam (Sad Poem)',
        cost: 15,
        description: 'Membacakan bait sajak sedih. Membuat musuh menjadi SEDIH (SAD).',
        target: 'ENEMY',
        effect: (user, target) => {
          target.emotion = 'SAD';
          return { damage: 0, heal: 0, emotionChange: 'SAD', message: `${user.name} membisikkan baris kata melankolis. ${target.name} kini merasa SEDIH (SAD).` };
        }
      },
      {
        id: 'luca_calm_down',
        name: 'Tarik Napas (Calm Down)',
        cost: 12,
        description: 'Mengatur napas mendalam. Memulihkan HP diri sendiri dan mengembalikan emosi ke Netral.',
        target: 'SELF',
        effect: (user, target) => {
          const heal = Math.floor(user.maxHp * 0.4);
          user.hp = Math.min(user.maxHp, user.hp + heal);
          user.emotion = 'NEUTRAL';
          return { damage: 0, heal, emotionChange: 'NEUTRAL', message: `${user.name} menarik napas dalam-dalam. Menenangkan pikirannya, memulihkan ${heal} HP dan kembali NETRAL.` };
        }
      }
    ]
  },
  {
    name: 'LUNA',
    maxHp: 140,
    hp: 140,
    maxMp: 45,
    mp: 45,
    atk: 22,
    def: 8,
    speed: 15,
    emotion: 'NEUTRAL',
    skills: [
      {
        id: 'luna_smash',
        name: 'Hantaman Riang (Smash)',
        cost: 8,
        description: 'Hantaman keras. Kerusakan berlipat jika Luna dalam kondisi marah (ANGRY).',
        target: 'ENEMY',
        effect: (user, target) => {
          let multiplier = 2.0;
          if (user.emotion === 'ANGRY') {
            multiplier = 3.2; // Huge bonus under Anger!
          }
          let damage = Math.max(8, Math.floor((user.atk * multiplier - target.def)));
          target.hp = Math.max(0, target.hp - damage);
          return { damage, heal: 0, message: `${user.name} menghantam keras! ${user.emotion === 'ANGRY' ? 'Hantaman membara!' : ''} Memberikan ${damage} kerusakan pada ${target.name}.` };
        }
      },
      {
        id: 'luna_provoke',
        name: 'Ejekan Hangat (Taunt)',
        cost: 10,
        description: 'Menantang lawan dengan riang. Mengubah emosi sasaran menjadi MARAH (ANGRY).',
        target: 'ENEMY',
        effect: (user, target) => {
          target.emotion = 'ANGRY';
          return { damage: 0, heal: 0, emotionChange: 'ANGRY', message: `${user.name} menjulurkan lidahnya dengan jenaka. ${target.name} terpancing dan kini merasa MARAH!` };
        }
      }
    ]
  },
  {
    name: 'OLIVER',
    maxHp: 110,
    hp: 110,
    maxMp: 80,
    mp: 80,
    atk: 14,
    def: 12,
    speed: 10,
    emotion: 'NEUTRAL',
    skills: [
      {
        id: 'oliver_heal',
        name: 'Kue Hangat (Bake Cookie)',
        cost: 15,
        description: 'Membagikan kue hangat buatan sendiri untuk memulihkan HP rekan.',
        target: 'ALLY',
        effect: (user, target) => {
          const heal = 60;
          target.hp = Math.min(target.maxHp, target.hp + heal);
          return { damage: 0, heal, message: `${user.name} memberikan Kue Keping Cokelat hangat kepada ${target.name}. Memulihkan ${heal} HP!` };
        }
      },
      {
        id: 'oliver_encourage',
        name: 'Kata Motivasi (Encourage)',
        cost: 12,
        description: 'Memberikan pelukan hangat dan kalimat positif. Membuat emosi rekan menjadi SENANG (HAPPY).',
        target: 'ALLY',
        effect: (user, target) => {
          target.emotion = 'HAPPY';
          return { damage: 0, heal: 0, emotionChange: 'HAPPY', message: `${user.name} memberikan senyuman tulus kepada ${target.name}. ${target.name} merasa dicintai dan kini menjadi SENANG!` };
        }
      }
    ]
  }
];

export const ENEMIES_DATABASE: Enemy[] = [
  {
    id: 'enemy_shadow',
    name: 'Bayangan Keraguan (Doubt)',
    maxHp: 250,
    hp: 250,
    atk: 16,
    def: 6,
    speed: 11,
    emotion: 'SAD',
    portrait: 'shadow',
    description: 'Manifestasi dari ketakutan Luca bahwa ia tidak akan pernah bisa melangkah ke depan.',
    type: 'SHADOW'
  },
  {
    id: 'enemy_toy',
    name: 'Gajah Mainan Berdebu (Melody)',
    maxHp: 180,
    hp: 180,
    atk: 15,
    def: 10,
    speed: 9,
    emotion: 'NEUTRAL',
    portrait: 'toy',
    description: 'Mainan plastik usang yang ditinggalkan di laci lemari sepuluh tahun lalu.',
    type: 'SPOOKY_TOY'
  },
  {
    id: 'enemy_guilt',
    name: 'Gemuruh Rasa Bersalah (Guilt)',
    maxHp: 320,
    hp: 320,
    atk: 19,
    def: 9,
    speed: 13,
    emotion: 'NEUTRAL',
    portrait: 'guilt',
    description: 'Suara-suara berbisik yang selalu menggema sesaat sebelum Luca tertidur.',
    type: 'GRIEF_REMNANT'
  },
  {
    id: 'enemy_marissa_phantom',
    name: 'Kenangan Marissa (Lost Memory)',
    maxHp: 480,
    hp: 480,
    atk: 22,
    def: 12,
    speed: 14,
    emotion: 'SAD',
    portrait: 'marissa',
    description: 'Jiwa penuh kasih Marissa yang menanti Luca di batas antara kepasrahan dan kenyataan.',
    type: 'SWEET_HEART_MIMIC'
  }
];

export const INITIAL_ITEMS: Item[] = [
  {
    id: 'item_apple',
    name: 'Apel Kenangan',
    description: 'Apel manis dari kebun lama. Memulihkan 40 HP.',
    type: 'HP',
    value: 40,
    count: 3
  },
  {
    id: 'item_juice',
    name: 'Jus Melon Manis',
    description: 'Minuman dingin menyegarkan. Memulihkan 30 JUICE (MP).',
    type: 'MP',
    value: 30,
    count: 2
  },
  {
    id: 'item_sketchbook',
    name: 'Buku Gambar Kusut',
    description: 'Berisi coretan pensil warna. Membuat emosi menjadi BAHAGIA (HAPPY).',
    type: 'EMOTION',
    value: 'HAPPY',
    count: 2
  },
  {
    id: 'item_key_truth',
    name: 'Kunci Berkarat',
    description: 'Kunci misterius yang memanggil memori kelam.',
    type: 'KEY',
    value: 0,
    count: 1
  }
];

export const NARRATIVE_STORYLINE: Record<string, StoryNode> = {
  // --- SEGMENT 1: WHITE SPACE ---
  'ws_start': {
    id: 'ws_start',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'NEUTRAL',
    text: 'Selamat datang di WHITE SPACE. Tempat ini selalu tenang, selalu sepi, dan selalu dingin. Kamu telah berada di sini selama yang kamu ingat.',
    nextNodeId: 'ws_choices'
  },
  'ws_choices': {
    id: 'ws_choices',
    speaker: 'LUCA',
    portrait: 'luca',
    emotion: 'NEUTRAL',
    text: 'Ada sebuah laptop tua berdebu yang menyala di dekat tikarmu, seekor kucing hitam yang menatapmu kosong, dan sebuah pintu putih melayang di kejauhan.',
    choices: [
      { text: 'Periksa Laptop Tua', nextNodeId: 'ws_laptop' },
      { text: 'Elus Kucing Hitam', nextNodeId: 'ws_cat' },
      { text: 'Dekati Pintu Putih', nextNodeId: 'ws_door_confirm' }
    ]
  },
  'ws_laptop': {
    id: 'ws_laptop',
    speaker: 'LAPTOP',
    portrait: 'laptop',
    emotion: 'NEUTRAL',
    text: 'Layar laptop menampilkan coretan harian: "Hari ke-1032. Menimbun ingatan di sudut terdalam tidak membuatnya lenyap. Dia masih menatapku di dalam mimpi."',
    nextNodeId: 'ws_choices'
  },
  'ws_cat': {
    id: 'ws_cat',
    speaker: 'MEOW (Kucing Hitam)',
    portrait: 'cat',
    emotion: 'NEUTRAL',
    text: '"Meow... Menunggu seseorang yang takkan kembali hanya akan menumpuk debu di hatimu, Luca. Mengapa tidak berjalan mendobrak batas dunia ini?"',
    nextNodeId: 'ws_choices'
  },
  'ws_door_confirm': {
    id: 'ws_door_confirm',
    speaker: 'PINTU PUTIH',
    portrait: 'door',
    emotion: 'NEUTRAL',
    text: 'Sebuah kenop kuningan dingin disentuh tanganmu. Saat memutarnya, angin berbau lavender hangat berembus kencang, menggantikan keheningan total.',
    choices: [
      { text: 'Melangkah Masuk (Ke Dunia Mimpi)', nextNodeId: 'dream_enter' },
      { text: 'Kembali Melamun', nextNodeId: 'ws_choices' }
    ]
  },

  // --- SEGMENT 2: DREAM ENTER ---
  'dream_enter': {
    id: 'dream_enter',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Seketika, warna-warna pastel yang cerah meledak di sekelilingmu! Rumput ungu berkilau di bawah siraman cahaya bintang bernuansa jingga dan merah muda.',
    nextNodeId: 'dream_welcome'
  },
  'dream_welcome': {
    id: 'dream_welcome',
    speaker: 'LUNA',
    portrait: 'luna',
    emotion: 'HAPPY',
    text: 'LUCA!!! Kamu akhirnya keluar dari kamarmu! Kami semua sudah menunggumu sangat lama untuk bermain bersama di Taman Bintang!',
    nextNodeId: 'dream_oliver_greet'
  },
  'dream_oliver_greet': {
    id: 'dream_oliver_greet',
    speaker: 'OLIVER',
    portrait: 'oliver',
    emotion: 'NEUTRAL',
    text: 'Senang melihatmu lagi, Luca. Tarik napasmu dalam-dalam. Di sini aman. Tidak ada kesedihan dari luar yang bisa menyentuhmu.',
    nextNodeId: 'dream_milo_scared'
  },
  'dream_milo_scared': {
    id: 'dream_milo_scared',
    speaker: 'MILO',
    portrait: 'milo',
    emotion: 'SAD',
    text: 'T-tapi... belakangan ini di ujung utara hutan, Bayangan Gelap mengepung jalan setapak. Aku takut bayangan itu akan menghapus langit pastel kita...',
    choices: [
      { text: '"Kita akan menghadapinya bersama."', nextNodeId: 'dream_opt_brave' },
      { text: '"Mungkin kita sebaiknya diam saja di sini."', nextNodeId: 'dream_opt_careful' }
    ]
  },
  'dream_opt_brave': {
    id: 'dream_opt_brave',
    speaker: 'LUNA',
    portrait: 'luna',
    emotion: 'ANGRY',
    text: 'Benar sekali, Luca! Aku membawa palu mainanku yang tangguh! Jika ada monster bayangan yang berani mengganggu kenangan kita, akan kuhajar mereka!',
    nextNodeId: 'dream_setup_explore'
  },
  'dream_opt_careful': {
    id: 'dream_opt_careful',
    speaker: 'OLIVER',
    portrait: 'oliver',
    emotion: 'HAPPY',
    text: 'Tetap waspada itu keputusan dewasa, Luca. Namun kadangkala, untuk mempertahankan kedamaian tempat bermain ini, kita harus membersihkan debu-debu gelap itu.',
    nextNodeId: 'dream_setup_explore'
  },
  'dream_setup_explore': {
    id: 'dream_setup_explore',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'NEUTRAL',
    text: 'Kini, kamu bebas mengeksplorasi wilayah mimpi ini. Gunakan panel navigasi untuk bergerak di sekitar peta piksel. Temukan kebenaran yang terkunci.',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },

  // --- SEGMENT 3: INTERACTIVE TRIGGERS ---
  'talk_luna_playground': {
    id: 'talk_luna_playground',
    speaker: 'LUNA',
    portrait: 'luna',
    emotion: 'HAPPY',
    text: 'Luca! Tahukah kamu bahwa emosi memiliki kekuatan dalam pertarungan? Ingat segitiganya!\n\n■ HAPPY mengalahkan ANGRY\n■ ANGRY mengalahkan SAD\n■ SAD mengalahkan HAPPY\n\nManfaatkan emosimu untuk menembus pertahanan musuh!',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },
  'talk_oliver_playground': {
    id: 'talk_oliver_playground',
    speaker: 'OLIVER',
    portrait: 'oliver',
    emotion: 'HAPPY',
    text: 'Jika timmu kehabisan tenaga, aku selalu di sini mengawasi. Jangan ragu memakan apel atau meminum jus melon yang kusimpan.',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },
  'talk_milo_flowers': {
    id: 'talk_milo_flowers',
    speaker: 'MILO',
    portrait: 'milo',
    emotion: 'SAD',
    text: 'Aku sedang menata mahkota bunga krisan... Marissa dahulu menyukai bunga kuning ini. Menurutmu, apakah Marissa sedang tersenyum menatap kita dari lambaian angin?',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },

  // --- SEGMENT 4: DEEP WOODS ENEMY TRIGGER ---
  'forest_shadow_meet': {
    id: 'forest_shadow_meet',
    speaker: 'BAYANGAN RAGU',
    portrait: 'shadow',
    emotion: 'SAD',
    text: 'Kau berlari begitu dalam ke dalam keindahan ilusi ini, Luca... Tapi sedalam apapun kepalsuan ini, ia tidak akan pernah menghapus kenangan sore hari itu. Air yang meluap, derit ayunan yang terhenti...',
    nextNodeId: 'forest_battle_start'
  },
  'forest_battle_start': {
    id: 'forest_battle_start',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'NEUTRAL',
    text: 'Tekanan psikologis mendadak mencekam udara! Musuh menyerang!',
    nextNodeId: 'TRIGGER_BATTLE_SHADOW'
  },

  // --- SEGMENT 5: POST SHADOW BATTLE ---
  'post_battle_shadow_won': {
    id: 'post_battle_shadow_won',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Bayangan itu meluruh menjadi pendaran cahaya berkilau merah muda. Detak jantungmu yang kencang perlahan melambat.',
    nextNodeId: 'post_battle_shadow_won_learned_skill'
  },
  'post_battle_revelation': {
    id: 'post_battle_revelation',
    speaker: 'LUNA',
    portrait: 'luna',
    emotion: 'SAD',
    text: 'Luca... apa yang dikatakan bayangan tadi tentang "ayunan yang terhenti"? Mengapa kepalaku mendadak terasa begitu pening saat mengingat kehidupan nyata?',
    nextNodeId: 'oliver_grief_revelation'
  },
  'oliver_grief_revelation': {
    id: 'oliver_grief_revelation',
    speaker: 'OLIVER',
    portrait: 'oliver',
    emotion: 'SAD',
    text: 'Luca... Kita diciptakan oleh ingatanmu untuk menemanimu bertahan di sini. Tapi cepat atau lambat, kunci berkarat di saku bajumu harus membuka kotak kejujuran.',
    nextNodeId: 'milo_grief_revelation'
  },
  'milo_grief_revelation': {
    id: 'milo_grief_revelation',
    speaker: 'MILO',
    portrait: 'milo',
    emotion: 'SAD',
    text: 'Di balik reruntuhan pohon tua sebelah timur laut... kami melihat makam memori Marissa. Pergilah ke sana, Luca. Kami akan menemanimu sampai gerbang terakhir.',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },

  // --- SEGMENT 6: MARISSA CONFRONTATION ---
  'marissa_confront_meet': {
    id: 'marissa_confront_meet',
    speaker: 'MARISSA',
    portrait: 'marissa',
    emotion: 'NEUTRAL',
    text: 'Luca... Adikku tersayang. Kamu telah tertidur begitu lama di ranjang kamar nyatamu, diselimuti selimut bersalah yang teramat tebal, merajut dunia bermain ini untuk menolak kepergianku.',
    nextNodeId: 'marissa_confront_2'
  },
  'marissa_confront_2': {
    id: 'marissa_confront_2',
    speaker: 'MARISSA',
    portrait: 'marissa',
    emotion: 'SAD',
    text: 'Kecelakaan sore hari di danau itu... bukanlah kesalahanmu. Aku telah merelakannya, Luca. Namun mengapa kamu belum rela melepaskan genggaman tanganmu?',
    choices: [
      { text: '"Karena aku tidak sanggup hidup tanpamu..."', nextNodeId: 'marissa_grief_fight' },
      { text: '"Aku takut menghadapi dunia nyata yang sepi."', nextNodeId: 'marissa_grief_fight' }
    ]
  },
  'marissa_grief_fight': {
    id: 'marissa_grief_fight',
    speaker: 'MARISSA',
    portrait: 'marissa',
    emotion: 'SAD',
    text: 'Bila begitu... lawanlah ketakutanmu di dalam hatimu ini, Luca! Buktikan bahwa jiwamu cukup kuat untuk menerjang badai ingatan!',
    nextNodeId: 'TRIGGER_BATTLE_MARISSA'
  },

  // --- SEGMENT 7: ENDINGS ---
  'ending_confront_won': {
    id: 'ending_confront_won',
    speaker: 'MARISSA',
    portrait: 'marissa',
    emotion: 'HAPPY',
    text: 'Kamu berhasil, Luca. Jiwamu telah membakar habis kabut tebal rasa bersalah itu. Lihatlah mereka... teman-teman imajinasimu tersenyum melepaskanmu.',
    nextNodeId: 'ending_friends_farewell'
  },
  'ending_friends_farewell': {
    id: 'ending_friends_farewell',
    speaker: 'LUNA & REKAN',
    portrait: 'friends',
    emotion: 'HAPPY',
    text: 'Selamat tinggal, Luca! Bawa tawa kami ke dunia nyatamu yang indah. Hiduplah dengan penuh keberanian!',
    nextNodeId: 'ending_choice_outcome'
  },
  'ending_choice_outcome': {
    id: 'ending_choice_outcome',
    speaker: 'KOTAK KEBENARAN',
    portrait: 'truth',
    emotion: 'NEUTRAL',
    text: 'Gerbang mimpi mulai meluruh. Sekarang saatnya memutuskan nasib akhir perjalanan Luca.',
    choices: [
      { text: 'TERBANGUN (Accept reality, live on for Marissa)', nextNodeId: 'ending_wake_up' },
      { text: 'TETAP TERTIDUR (Stay in the beautiful eternal dream)', nextNodeId: 'ending_sleep_forever' }
    ]
  },
  'ending_wake_up': {
    id: 'ending_wake_up',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Luca membuka matanya. Sinar matahari pagi yang hangat menerobos jendela rumah sakit yang terbuka. Wangi bunga krisan segar tercium di atas meja samping ranjang. Air mata jatuh mengalir, namun kali ini bukan rasa takut, melainkan kelegaan mendalam. Luca tersenyum tipis. Ia siap berjalan lagi.',
    nextNodeId: 'GAME_OVER_SUCCESS'
  },
  'ending_sleep_forever': {
    id: 'ending_sleep_forever',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'SAD',
    text: 'Luca menutup rapat-rapat kunci berkarat itu dan membuangnya jauh ke pelukan semak-semak hutan ungu. Di WHITE SPACE yang sunyi, ia meringkuk tersenyum. Lilin di atas meja imajinasinya padam perlahan. Luca memilih mempertahankan mimpi selamanya, hanyut dalam kehangatan fiktif yang melindunginya dari dinginnya realitas.',
    nextNodeId: 'GAME_OVER_MELANCHOLY'
  },
  'shadow_gate_locked': {
    id: 'shadow_gate_locked',
    speaker: 'KABUT HITAM',
    portrait: 'narrator',
    emotion: 'SAD',
    text: 'Kabut hitam pekat yang dingin menghalangi jalan batin ini. Kamu mendengar raungan melodi gajah mainan di barat daya hutan (2, 14) dan desis rasa bersalah di rawa kering sebelah kanan (13, 8). Dua simpul kepasrahan ini harus dilepaskan terlebih dahulu!',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },
  'toy_encounter': {
    id: 'toy_encounter',
    speaker: 'GAJAH MELODY',
    portrait: 'laptop',
    emotion: 'SAD',
    text: 'S-suara musik kotaku telah tersendat karat tenun... Luca, mengapa kamu menyembunyikanku di dalam peti tertutup? Apakah aku seburuk itu setelah Marissa pergi?',
    choices: [
      { text: 'Hadapi ingatan boneka gajah usang!', nextNodeId: 'toy_battle_start' },
      { text: 'Mundur perlahan', nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE' }
    ]
  },
  'toy_battle_start': {
    id: 'toy_battle_start',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'SAD',
    text: 'Lagu gila boneka gajah usang melengking keras! Mainan karat itu menyerang!',
    nextNodeId: 'TRIGGER_BATTLE_TOY'
  },
  'post_battle_toy_won': {
    id: 'post_battle_toy_won',
    speaker: 'OLIVER',
    portrait: 'oliver',
    emotion: 'HAPPY',
    text: 'Mainan gajah berdebu itu tersenyum tenang, melodi sedihnya berubah menjadi simfoni damai lalu melebur jadi cahaya bintang kuning. Oliver merasakan kehangatan baru dan membagikannya ke seluruh tim!',
    nextNodeId: 'post_battle_toy_skill_reveal'
  },
  'post_battle_toy_skill_reveal': {
    id: 'post_battle_toy_skill_reveal',
    speaker: 'SISTEM',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Oliver terinspirasi oleh kehangatan memori lama. Ia mempelajari keterampilan hebat baru: "Sup Harapan (Hope Soup)" (Memulihkan HP seluruh tim!)',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },
  'guilt_encounter': {
    id: 'guilt_encounter',
    speaker: 'GEMURUH BERSALAH',
    portrait: 'truth',
    emotion: 'SAD',
    text: 'Luca... "Andai saja kamu memegang tangannya lebih erat sore itu..." "Andai kamu tidak mengajaknya bermain di tepi rawa..." Mengapa kamu bebas melangkah sementara pasir jiwanya tenggelam?',
    choices: [
      { text: 'Hadapi bisikan bersalah ini!', nextNodeId: 'guilt_battle_start' },
      { text: 'Tutup telinga dan lari', nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE' }
    ]
  },
  'guilt_battle_start': {
    id: 'guilt_battle_start',
    speaker: 'NARASI',
    portrait: 'narrator',
    emotion: 'SAD',
    text: 'Pikiran burukmu merasuki udara rawa! Pertempuran psikologis bersalah pecah!',
    nextNodeId: 'TRIGGER_BATTLE_GUILT'
  },
  'post_battle_guilt_won': {
    id: 'post_battle_guilt_won',
    speaker: 'LUNA',
    portrait: 'luna',
    emotion: 'HAPPY',
    text: 'Gemuruh bersalah meluruh menjadi hembusan angin lavender tenang dan hancur berkeping murni. Luna tersenyum liar menikmati kobaran emosinya!',
    nextNodeId: 'post_battle_guilt_skill_reveal'
  },
  'post_battle_guilt_skill_reveal': {
    id: 'post_battle_guilt_skill_reveal',
    speaker: 'SISTEM',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Luna menemukan emosi liar baru dalam jiwanya! Ia mempelajari keterampilan hebat baru: "Tarian Amarah (Rage Dance)" (Meningkatkan ATK secara permanen dan mengubah emosi dirinya menjadi MARAH!)',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },
  'post_battle_shadow_won_learned_skill': {
    id: 'post_battle_shadow_won_learned_skill',
    speaker: 'SISTEM',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Luca menaklukkan keraguan batinnya! Ia mempelajari keterampilan serangan pamungkas baru: "Tebasan Realitas (Reality Slash)" (Damage berat tunggal, serangan kritikal otomatis bernilai sangat tinggi jika target memiliki emosi SEDIH!)',
    nextNodeId: 'post_battle_revelation'
  },
  'treasure_chest_1': {
    id: 'treasure_chest_1',
    speaker: 'SISTEM',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Kamu membuka Kotak Kenangan Mainan Lama! Menemukan Apel Kenangan +2! Barang pemulihan ditambahkan ke inventaris.',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  },
  'treasure_chest_2': {
    id: 'treasure_chest_2',
    speaker: 'SISTEM',
    portrait: 'narrator',
    emotion: 'HAPPY',
    text: 'Kamu membuka Tabung Cairan Jiwa! Menemukan Jus Melon Manis +2! Barang pemulihan ditambahkan ke inventaris.',
    nextNodeId: 'CLOSE_DIALOG_TO_EXPLORE'
  }
};
