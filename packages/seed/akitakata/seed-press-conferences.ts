/**
 * seed-press-conferences.ts
 *
 * 市長定例記者会見データをDBに投入する。
 * 既存データ（同一slug）はスキップする。
 *
 * 使い方:
 *   tsx --env-file=../../.env akitakata/seed-press-conferences.ts
 *
 * 注意:
 *   会見テキストはYouTube自動生成字幕から構造化。公式文字起こしではないため
 *   一部の固有名詞・数値に誤りが含まれる可能性がある。随時修正すること。
 */

import { createAdminClient } from "../shared/helper";

type TurnInput = {
  /** executive=市長 / reporter=記者 / secretariat=担当課職員 */
  speaker: "executive" | "reporter" | "secretariat";
  speakerName: string | null;
  content: string;
  orderIndex: number;
};

type ResourceLinkInput = {
  label: string;
  url: string;
};

type ItemInput = {
  itemType: "announcement" | "qa";
  orderIndex: number;
  title: string;
  summary: string | null;
  resourceUrls?: ResourceLinkInput[];
  turns: TurnInput[];
};

type PressConferenceInput = {
  slug: string;
  title: string;
  heldAt: string;
  youtubeUrl: string | null;
  status: string;
  items: ItemInput[];
};

const DATA: PressConferenceInput[] = [
  {
    slug: "2026-03-23",
    title: "令和8年3月 市長定例記者会見",
    heldAt: "2026-03-23",
    youtubeUrl: "https://www.youtube.com/watch?v=dBEPYtqF1jY",
    status: "published",
    items: [
      {
        itemType: "announcement",
        orderIndex: 0,
        title: "第3次安芸高田市総合計画の策定",
        summary:
          "市の最上位計画となる第3次総合計画を策定。基本構想の計画期間をこれまでの10年から20年に延長し、長期視点での政策整理を実施。基本計画は4年ごとに見直し（市長任期と連動）。幸福度・地域への愛着などの主観指標も新たに導入。市ホームページで閲覧可能。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 1,
        title: "お太助ワゴンにWeb予約を導入",
        summary:
          "デマンド交通「お太助ワゴン」にWeb予約システムを導入。従来の電話予約に加え24時間いつでもオンライン予約が可能となる。3月26日からWeb利用登録を開始し、4月13日から予約受付、4月15日から運行開始。既存の電話予約・紙登録も継続。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 2,
        title: "重点支援地方交付金 現金給付事業（住民1人1万円）",
        summary:
          "国の物価高等対応重点支援地方創生臨時交付金を活用し、住民1人あたり1万円を給付。4月14日（火）から郵便局窓口での受け取り開始。受け取り期間は6月30日まで。対象は2025年12月1日時点の住民登録者（約2万5430人）。コールセンターは4月1日から開設。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 3,
        title: "副業型地域活性化起業人の募集",
        summary:
          "総務省の副業型地域活性化起業人制度を活用し、動画・SNS運用の専門人材を受け入れる。YouTube・Instagramを活用した情報発信強化が目的。4月1日から募集開始（受付は4月22日まで）、6月上旬に契約締結予定。3大都市圏の企業に勤務する専門知識を持つ方が対象。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 4,
        title: "事業所省エネ設備導入支援事業（第2次募集）",
        summary:
          "市内の中小企業を対象に、省エネ設備の交換・新設に最大50万円（対象経費の3/4以内）を支援。昨年度実施の第2次募集。申請受付は5月11日（月）から7月31日まで（予算上限に達し次第終了）。支援対象期間は4月1日〜11月30日。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 5,
        title: "ひろしま神楽春夏秋冬特別公演 in 神楽ドーム",
        summary:
          "広島県内の神楽継承団体による特別公演を神楽ドームで開催。安芸高田市2団体・北広島町2団体・広島市1団体・廿日市市1団体の計6団体が出演し、各地に伝わる特色ある神楽を披露。令和2年度から継続している取り組み。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 6,
        title: "夜叉ぎょうざ（鹿肉餃子）を新発売",
        summary:
          "昨年末の学生アイデアソンで提案された「鹿肉餃子」を地域4事業者の合同プロジェクトで商品化。安芸高田市産の鹿肉と地元味噌を使用した冷凍餃子（20個入り・税込1,080円）を3月28日（土）から神楽門前湯治村で販売開始。発売記念イベントとして3月28〜31日に広島駅でも販売・飲食提供を実施。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 7,
        title: "【ふるさと納税返礼品紹介】岡田ハッピーファーム「しあわせ漬け」",
        summary:
          "今月のふるさと納税返礼品として、岡田ハッピーファームの「しあわせ漬け」を紹介。夫婦2人で始めた玄米専業農家が、収穫した玄米を使って開発したオリジナルの漬物。シャキシャキとした食感が特徴でご飯との相性抜群。「お客様の日々が少しでもハッピーになるように」という思いを込めた一品。",
        turns: [],
      },
      {
        itemType: "qa",
        orderIndex: 8,
        title: "重点支援地方交付金の発送時期・対象者数について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "中国新聞",
            content:
              "決定通知兼申請書はいつ頃発送されるのか。また対象者は何人か。",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "具体的な日付は決まっていないが、今月中に発送する準備を進めている。対象者は2025年12月1日時点で2万5430人。ただし単独世帯で亡くなられた方や国外転出者を除くため、実際の人数はそれより少なくなる見込み。",
            orderIndex: 1,
          },
        ],
      },
      {
        itemType: "qa",
        orderIndex: 9,
        title: "甲立駅への券売機設置について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "中国新聞",
            content:
              "先の定例会で甲立駅に券売機を設置するという答弁があったが、経緯といつ設置されるのか教えてほしい。",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "甲立駅で有人販売を委託していたが、委託先から予定より早く終了したいという連絡があった。地元からの存続要望もある中で、2月下旬にJR西日本の社長を訪問し、市として存続が難しい状況と経緯を説明した上で券売機の設置をお願いした。社長にも状況をご理解いただき、後日「新年度になるが券売機設置の方向で社内協議を進める」と連絡をいただいた。市の負担は場所の提供と電気代のみで、その他コストはJR側が負担。今年度早々に設置されると見込んでいる。",
            orderIndex: 1,
          },
        ],
      },
    ],
  },
  {
    slug: "2026-04-28",
    title: "令和8年4月 市長定例記者会見",
    heldAt: "2026-04-28",
    youtubeUrl: "https://www.youtube.com/watch?v=Gj3VTE8UJUQ",
    status: "published",
    items: [
      {
        itemType: "announcement",
        orderIndex: 0,
        title: "学校の机・椅子をモンゴル国の学校へ寄贈",
        summary:
          "全児童の机・椅子を新式規格に更新した際の旧机・椅子を、国づくり人づくり財団を通じてモンゴル国の学校へ寄贈。現地の子どもたちの学習環境充実に活用される。この日の午後に新モンゴル日本学園の理事長が安芸高田市を表敬訪問。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 1,
        title: "市長との対話集会の開催について",
        summary:
          "市民センター・文化センターの組織について「これからの地域拠点の形」をテーマとした対話集会を開催。人口減少・高齢化が進む中、市民センターや文化センターのあり方を市民と意見交換しながら検討する。事前申し込み不要。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 2,
        title: "広島神楽関西公演（西宮）",
        summary:
          "5回目となる広島神楽関西公演を2026年7月4日（土）に兵庫県立芸術文化センター（兵庫県西宮市）で開催。安芸高田市・北広島・安芸太田町の3市町の神楽団が出演。前売りチケットは4月29日10時から一般販売開始。4市町の特産品販売・神楽衣装体験も実施。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 3,
        title: "安芸高田ハンドボールクラブ応援事業",
        summary:
          "リーグHで活躍する地元ハンドボールクラブのシーズン終盤の地元開催試合（5月3日・5月23日）を応援。安芸高田市在住または在勤の方は無料招待（協賛企業による）。バルーンスティックを配布。",
        turns: [],
      },
      {
        itemType: "qa",
        orderIndex: 4,
        title: "対話集会の開催時間帯を昼間にした理由",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: null,
            content:
              "これまで夜に開催していたと思いますが、今回は昼間の時間帯が多いようです。仕事をしている人は参加しにくい時間帯だと思いますが、なぜ昼間にしたのでしょうか？",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "夕飯時の時間帯だったり、暗くなってから出かけるのが出づらいというお声をいただいていましたので、今回は昼間の時間帯に切り替えてみました。ただ、1回分は夜の時間帯も設定していますので、昼間の参加が難しい方はそちらにご参加ください。",
            orderIndex: 1,
          },
          {
            speaker: "reporter",
            speakerName: null,
            content:
              "そういう声はどのくらいあったのでしょうか？",
            orderIndex: 2,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "正式な数ではないのですが、日常的に市民の方からそういったお声を聞いているというところです。",
            orderIndex: 3,
          },
        ],
      },
      {
        itemType: "qa",
        orderIndex: 5,
        title: "広島神楽関西公演の過去実績と予算について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: null,
            content:
              "5回目とのことですが、1回目から4回目はどこで開催されたのでしょうか？またチケットの売れ行きはいかがでしたか？",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "これまでは大阪のメルパルクホールや堺市のフェニーチェといった施設で開催しています。詳細な過去の開催場所や収容人数については手元にありませんので、後日共有します。チケットについては、完売の年もありますが、昨年は一部残ってしまいました。",
            orderIndex: 1,
          },
          {
            speaker: "reporter",
            speakerName: null,
            content:
              "予算は全体でいくらくらいで、3市町で分担されるのでしょうか？",
            orderIndex: 2,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "参加される北広島町・安芸太田町にもご負担いただいており、各市町120万円の負担となっています。",
            orderIndex: 3,
          },
        ],
      },
    ],
  },
  {
    slug: "2026-08-24",
    title: "令和8年8月 市長定例記者会見",
    heldAt: "2026-08-24",
    youtubeUrl: "https://www.youtube.com/watch?v=bdm_HliFnl4",
    status: "published",
    items: [
      {
        itemType: "announcement",
        orderIndex: 0,
        title: "萩市「大照院」法要への参加（冒頭報告）",
        summary:
          "8月13日に山口県萩市の大照院で行われた法要に参加。大照院は毛利家の菩提寺であり、毛利家歴代藩主の霊が祀られ、厳かな雰囲気の中で参列。安芸高田市と萩市は毛利氏を通じた歴史的なつながりがあり、今回の法要参加をきっかけに今後も交流を深めていきたいと考えている。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 1,
        title: "NANJOキズナのわ元就の里リレーマラソン2026 ゲスト出演決定（冒頭報告）",
        summary:
          "10月10日（土）にスターライトビクトリアスポーツパークで開催するNANJOキズナのわ元就の里リレーマラソン2026のスターゲストとして、現在大河ドラマ「豊臣兄弟！」に出演中の俳優・濱田翔吾さんの参加が正式決定。参加募集は9月13日（日）まで。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 2,
        title: "芸備線改良への公費投入報道についての見解（冒頭報告）",
        summary:
          "中国新聞が報道した「芸備線改良に公費投入」について、現時点では具体的に決定した事実ではない。しかし芸備線は地域の生活・経済を支える重要な資産であり、三次方・広島まちづくり交通協議会において活性化に向けた議論を進めてきた。今後も国・県・沿線自治体・JRと連携し、公共交通ネットワークの利便性向上と持続可能性確保の取り組みについてどのような支援・役割が可能か検討を続ける。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 3,
        title: "TOYOTA GAZOO Racing ラリーチャレンジ2026 in安芸高田 盛況報告（冒頭報告）",
        summary:
          "昨日（8月23日）、高宮町のTS高田サーキットで開催し、事務局発表で5,000人が来場。4年ぶりの開催として市内外・県外から多数の来場者があった。関係人口を増やす取り組みの一つとして来年・再来年も継続していきたい方針。当日プレオープンしたスポーツミュージアムにはロードスター初代車両が展示され、ミュージアムを目当てに来場した方もいた。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 4,
        title: "安芸高田市「ゼロカーボンシティ」宣言",
        summary:
          "2050年までに二酸化炭素排出量の実質ゼロを目指す「安芸高田市ゼロカーボンシティ」をここに宣言。市民・事業者・行政が一体となって脱炭素に向けた取り組みを推進する。2013年度基準（55万t-CO₂）から2035年度までに21.8万t（60%削減）、2050年に実質ゼロを目標に設定。今年度、環境基本計画改定・地球温暖化対策実行計画（事務事業編）策定にあわせて具体的な取り組みを検討・反映させる。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/43/8a/438a7b74-82e9-44a6-801e-dcd82c5443b6/shiryou-1_aki-takadashi-zeroka-bonshitei-sengen.pdf",
          },
          {
            label: "宣言書",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/fd/de/fdde68ff-f2bf-467d-869a-fa492997d677/shiryou-1-2_aki-takadashi-zeroka-bonshitei-sengen-kaki.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 5,
        title: "環境価値（Jクレジット）の活用に関する連携協定の締結",
        summary:
          "アイリス大山株式会社・株式会社バイウィルと安芸高田市の3者で、ゼロカーボンシティ実現に向けたJクレジット活用に関する連携協定を締結。アイリス大山が設置するLED照明設備の省エネ効果をJクレジット化・販売支援するほか、森林管理・空調設備更新等によるJクレジット創出ポテンシャル調査も実施。締結式は9月4日（金）15時〜、安芸高田市役所2階。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/7c/a9/7ca9e089-9ac8-49f7-bfd2-ad35b0076ce4/shiryou-2_kankyou-kachi-no-katsuyou-ni-kansu-ru-renkei-kyoutei-no-teiketsu.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 6,
        title: "ネーミングライツパートナーの募集",
        summary:
          "市が所有する4施設のネーミングライツパートナーを募集。①安芸高田市サッカー公園（サンフレッチェ広島の練習拠点）：年額300万円以上・期間2027年4月〜2030年3月・公募期間9月1日〜11月30日。②緑生涯学習センター 学び・③甲田文化センター ミューズ・④向原生涯学習センター 未来の3施設：年額100万円以上・期間2027年4月〜2032年3月・公募期間9月1日〜11月27日。詳細は9月1日に市ホームページで公開。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/0f/7b/0f7b132c-38f3-42f7-9247-1d881eecb2b3/shiryou-3_ne-minguraitsupa-tona-no-boshuu.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 7,
        title: "第7回安芸高田こども神楽発表大会",
        summary:
          "市内各地域で活動する子ども神楽11団体が出演する第7回安芸高田こども神楽発表大会を9月21日（日・祝）に開催。チラシのイラストは安芸高田市立緑小学校の児童が作成。入場料は大人500円・高校生以下無料（当日券のみ・全席自由）。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/a8/83/a8836845-486e-413f-9c15-0ffa65c4c45d/shiryou-4_dai-7kai-aki-takada-kodomo-kagura-happyou-taikai.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/d8/11/d8111046-e635-4456-aadf-8cce788ebb21/shiryou-4-2_dai-7kai-aki-takada-kodomo-kagura-happyou-taikai-_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 8,
        title: "第9回佐賀県伝承芸能祭に天神神楽団が出演",
        summary:
          "佐賀県各地に受け継がれている伝統芸能が一堂に会する第9回佐賀県伝承芸能祭（9月6日・日、佐賀市文化会館大ホール、入場無料）に天神神楽団が特別出演。第1回から連続して安芸高田市の神楽団が特別出演しており、九州圏での広島・安芸高田神楽の認知度向上につながる取り組み。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/2f/29/2f29b828-36ad-4429-a901-dde60f98c3e2/shiryou-5_dai-9kai-sagaken-denshou-geinou-matsuri-ni-tenjin-kagura-dan-ga-shutsuen.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/10/c3/10c301d9-5bae-432a-8e6d-3b9ed9ccebc2/shiryou-5-2_dai-9kai-sagaken-denshou-geinou-matsuri-_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 9,
        title: "ふるさと納税返礼品紹介：gallery えんがわ（アイハーブソルト）",
        summary:
          "今月の返礼品紹介は向原町のギャラリーえんがわ。作品展示とカフェを組み合わせた地域の交流拠点で、手作り作家のバッグ・アクセサリー・工芸作品も取り扱う。返礼品は向原町産の「アイ（藍）」と天然ハーブ・海塩をブレンドした手作り「アイハーブソルト」。古来から薬草としても親しまれ、ポリフェノールを含む藍を活用した商品。おにぎり・卵焼き・塩焼きなど様々な料理に使える上品な仕上がり。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/31/33/3133d7e4-79cb-46b2-bb8a-bc06abea5e54/shiryou-6_furusato-nouzei-no-henrei-hin-shoukai-_gallery_engawa.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "qa",
        orderIndex: 10,
        title: "Jクレジット活用・連携協定について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "読売新聞",
            content:
              "Jクレジットについてもう少し説明していただけますか？活用のイメージと、創出ポテンシャル調査で何が可能になるかを教えてください。",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "今進めているLED化によって傾向灯からLEDに更新されることで二酸化炭素が削減され、その削減量がJクレジットとして創出されます。このJクレジットを他の環境政策の財源として活用することを考えています。",
            orderIndex: 1,
          },
          {
            speaker: "reporter",
            speakerName: "読売新聞",
            content: "ポテンシャル調査とはどのようなものですか？",
            orderIndex: 2,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "今回の協定はLEDに特化していますが、例えば森林管理、ボイラーや空調設備の更新などによってもJクレジットが創出される可能性があります。こうした創出ポテンシャルについて調査を行っていただく内容になります。",
            orderIndex: 3,
          },
          {
            speaker: "reporter",
            speakerName: "読売新聞",
            content: "Jクレジットが創出されることで安芸高田市にどのようなメリットがあるのでしょうか？",
            orderIndex: 4,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "Jクレジット自体が収入になり、そのお金を他の環境政策に回して実行していくことができます。",
            orderIndex: 5,
          },
        ],
      },
      {
        itemType: "qa",
        orderIndex: 11,
        title: "ネーミングライツの金額設定の根拠について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "中国新聞",
            content:
              "サッカー公園と文化センター3施設で希望金額に差がありますが、その設定根拠を教えてください。",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "サッカー公園については、オープンから年数が経過し施設修繕費が年々増加しています。近年の小規模修繕だけでもかなりの費用がかかっており、それに加えてサンフレッチェのSNSや各メディアへの露出効果を総合的に勘案して金額を設定しました。文化センター3施設については、前回クリスタルジオのネーミングライツを実施した際の金額帯に合わせた形にしています。",
            orderIndex: 1,
          },
        ],
      },
      {
        itemType: "qa",
        orderIndex: 12,
        title: "向原高校の募集停止正式決定について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "広島テレビ",
            content:
              "2029年度から向原高校の生徒募集を停止することが正式決定されましたが、市長としての受け止めをお聞かせください。",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "安芸高田市には2つの県立高等学校があります。その1つである向原高校が募集停止になるということは、素直に残念・寂しい思いがしております。同窓会の皆さんや活生会委員会の皆様が公営塾・民間塾・下宿など様々な取り組みをされましたが、入学者の増加にはなかなかつながりませんでした。厳しい現実の上にこの決定がなされたと思います。",
            orderIndex: 1,
          },
          {
            speaker: "reporter",
            speakerName: "広島テレビ",
            content:
              "地域から若者が消えることへの今後の対策や考えはありますか？",
            orderIndex: 2,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "もう1校残る吉田高校が受け皿になるようにしっかりと向原高校の伝統も受け継ぎながら、サンフレッチェのユース・今後はジュニアユースも入ってきますので、中学校・高校の連携も含めて新たな魅力を今から考えていきたいと思います。",
            orderIndex: 3,
          },
        ],
      },
      {
        itemType: "qa",
        orderIndex: 13,
        title: "防災訓練・防災の日の取り組みについて",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "読売新聞",
            content:
              "近年、水害や地震など自然災害が増えています。9月1日の防災の日に向けた訓練やイベントの予定はありますか？",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "9月1日は例年通りの取り組みを行います。それ以外に市民対象の防災フェアのような体験会も開催したいと今計画中です。",
            orderIndex: 1,
          },
        ],
      },
      {
        itemType: "qa",
        orderIndex: 14,
        title: "熊対策・緊急猟の法改正への対応について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "NHK",
            content:
              "熊の緊急猟に関する法改正に伴い各自治体で運用ルールが課題となっています。安芸高田市として熊の緊急猟の現場での運用やルール化に向けてどのような取り組みをされていますか？",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "先般、緊急猟のマニュアルを制定しました。それに基づいて運用していきたいと思います。子どもたちへの安全対策については引き続き熊鈴の配布や学校での啓発、猟友会との連携などに力を入れていきます。猟友会・警察との連携は日々取っており、マニュアルができたことによって円滑に動けるようにしていきたいと思います。",
            orderIndex: 1,
          },
          {
            speaker: "reporter",
            speakerName: "NHK",
            content:
              "マニュアルの実行性を日頃から高めるための訓練確認など、取り組まれていることはありますか？",
            orderIndex: 2,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "まだマニュアルを制定したばかりで具体的な訓練には至っていませんが、有事の際に迷わず対応できるよう、担当部の方で猟友会との関係をしっかり維持してもらっています。警察との連携も日々取っており、マニュアルができたことで円滑に動けるよう、今後もこれらが起こらないことに向けた対策にもしっかりと力を入れていきたいと思います。",
            orderIndex: 3,
          },
        ],
      },
    ],
  },
  {
    slug: "2026-09-30",
    title: "令和8年9月 市長定例記者会見",
    heldAt: "2026-09-30",
    youtubeUrl: "https://www.youtube.com/watch?v=VL5sWQCSUIg",
    status: "published",
    items: [
      {
        itemType: "announcement",
        orderIndex: 0,
        title: "窓口DXに向けた窓口利用体験調査の実施",
        summary:
          "行政サービスのDX推進に向けた業務プロセス改革（BPR）の一環として、窓口DXSaaSの導入を見据えた「窓口利用体験調査」を10月20日（火）9時から約2時間、市役所本庁1階で実施する。職員が事前に設定した利用者像に従って来庁者役となり、必要な一連の手続きを実際に体験する。同日14時からはマルシンクリスタルアージョ小ホールでワークショップ形式の振り返りを行い、課題を抽出する。利用者目線での課題抽出と改善を図る取り組みは本市として初めて。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/d0/8e/d08e19ff-91f4-4185-8da2-fba71b84be36/shiryou-1_madoguchi-dxni-muke-ta-madoguchi-riyou-taiken-chousa-no-jisshi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 1,
        title: "秋季企画展「安芸高田 芸備線物語」を開催",
        summary:
          "芸備線全通90周年を記念した秋季企画展を10月2日（金）から12月7日（月）まで安芸高田市歴史民俗博物館で開催する。開館時間は9時〜17時、休館日は毎週火曜日（11月3日を除く）と11月4日（水）、入館料は一般500円・中学生以下無料。貴重な写真や歴史資料を通じて、地域の暮らしや産業の発展を支えてきた芸備線の歴史を紹介する。目玉は、チラシに使用した快速「ちどり」（1956年・吉田口駅、C58 323）のヘッドマーク実物と、近年新たに見つかった「ちどり」停車を告知するポスター。開業当時から戦後にかけての資料も充実しており、切符類など小さなものを含めると展示点数は100点を超える見込み。前回の企画展は開通100年にあたる2015年に開催したが、資料が集まりすぎて整理が追いつかず図録を作成できなかったため、今回は11年を経て改めて精選し、図録も作成して記録を残す。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/35/ea/35ea9b82-75b4-485e-94a1-eeeaf1995855/shiryou-2_shuuki-kikakuten-aki-takada-_geibisen-kikakuten-wo-kaisai.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/90/4a/904a5d37-b070-4293-bcb5-61c6ad0c57f5/shiryou-2-1_kikakuten-chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 2,
        title: "関連イベント：公開講座と芸備線ガイドツアー",
        summary:
          "企画展の関連イベントを2件開催する。①公開講座「アーカイブズにみる芸備線の成り立ちと地域」は10月11日（日）13時30分〜15時30分頃、マルシンクリスタルアージョ小ホールで開催。講師は広島県立文書館職員の西向宏介氏、受講料500円（博物館入館料込み、中学生以下無料）。②芸備線ガイドツアー「そうだ、芸備線に乗ろう！」は11月15日（日）13時〜16時に、バスと芸備線で向原駅・上三田駅・甲立駅を巡る。対象は市内在住・通勤通学者で定員20人（要予約）、参加費は一般3,000円・中学生以下1,000円（鉄道運賃別途）、10月2日（金）9時から受付開始。いずれも博物館サイト・窓口・電話で申し込む。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 3,
        title: "安芸高田わくながハンドボールクラブ選手激励会2026",
        summary:
          "2026-27リーグHレギュラーシーズンの開幕に向けて、地元の皆さんとともに選手を激励し更なる活躍を祈念するため、10月3日（土）10時〜11時（9時30分受付開始）に甲田文化センターミューズ多目的ホール（甲田町高田原）で選手激励会を開催する。事前申し込みは不要で、当日はお楽しみ抽選会も予定。開幕戦は10月12日（月・祝）14時試合開始、広島県立みよし公園電光石火みよしパークで大崎オーソル埼玉と対戦する。公式アプリ登録者は広島県内の全試合を無料観戦できる。市民アンケート（8月実施）で約8割が観戦経験なしと回答したことから、選手と地元の接点を深める必要性を感じ、今回初めて開催することとなった。主催は安芸高田わくなが応援事業実行委員会で、安芸高田市教育委員会も参画している。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/4b/e6/4be61ffc-789b-40d1-884d-662c6e1b5aa6/shiryou-3_aki-takada-wakunagahandobo-rukurabu-senshu-gekirei-kai.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 4,
        title: "災害代理寄附の実績報告（令和8年熊本地震）",
        summary:
          "令和8年7月に発生した熊本地震を受け、本市ではふるさと納税を活用した災害代理寄附として、熊本県宇城市・八代市・氷川町への寄附受付を代行している。8月末の集計で計89件・総額163万3300円の寄附が寄せられた。寄附者からは被災地の一日も早い復旧・復興を願う温かいメッセージも寄せられており、被災した住民や救援活動に取り組む方々、事務処理を代行する本市職員への応援の言葉もいただいている。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 5,
        title: "ふるさと納税返礼品紹介：有限会社エール",
        summary:
          "今月の返礼品紹介は、吉田町多治比に製造工場を構える有限会社エール。クッション類を中心に商品の企画から製造・販売までを一貫して行い、工場では縫製や綿入れ、ビーズ加工などにより健康や介護に役立つ商品を製造している。返礼品は①正座クッション（寄附額15,500円）：骨盤を立てて座ることで自然に背筋が伸び、長時間の正座による足や腰への負担を軽減。あぐらや座禅、瞑想にも使用でき、中身のパイプの量を調整して高さを変えれば枕としても利用できる。②カープ公認 骨盤スリムストレッチクッション（寄附額14,500円）：首から背骨に沿って敷くことで、スマートフォンやパソコンの使用による猫背や巻き肩が気になる方の肩甲骨ストレッチに活用できる。1日約3〜5分が目安。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/a5/02/a50230e5-24ad-403c-a92f-640288b49c6b/shiryou-4_furusato-nouzei-no-henrei-hin-shoukai-_yuugengaisha-e-ru.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "qa",
        orderIndex: 6,
        title: "芸備線企画展と利用促進の狙いについて",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "朝日新聞",
            content:
              "芸備線については再構築協議会の話もありましたが、こういう企画展というのは利用促進を狙うという意図もあるのでしょうか。",
            orderIndex: 0,
          },
          {
            speaker: "executive",
            speakerName: null,
            content:
              "もちろん利用促進を狙っての企画展ということもあります。それと全通90周年を記念してということもありますので、芸備線は普段その歴史に触れることがありませんから、こういう企画展で触れてもらうことによって、また芸備線の魅力を感じてもらい、少しでも利用しよう、乗って残そう芸備線ということに皆さんの思いがなっていただければという狙いもあります。",
            orderIndex: 1,
          },
        ],
      },
    ],
  },
  {
    slug: "2026-10-26",
    title: "令和8年10月 市長定例記者会見",
    heldAt: "2026-10-26",
    youtubeUrl: "https://www.youtube.com/watch?v=XoTOkwLeSX0",
    status: "published",
    items: [
      {
        itemType: "announcement",
        orderIndex: 0,
        title: "井辻食産株式会社製造の餃子を学校給食等に提供",
        summary:
          "井辻食産株式会社から地域貢献事業の一環として、安芸高田市産の食材（青ねぎ・チンゲン菜・鶏肉）を使用した餃子を学校給食等に提供したいとの申し出があり、11月20日（金）に市内の幼稚園・保育園・小中学校の計18施設、約2,000人分の給食に提供する。献立は「揚げ安芸高田ぎょうざ」で、1人当たり2個を提供する。市長は、地域の食材を活用した餃子が子どもたちの給食に提供されることを大変ありがたく思うとし、同社の厚意に感謝を述べた。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/eb/ca/ebca8338-cbb7-4410-bd89-9bd2e599078d/shiryou-1_i-tsuji-shoku-san-kabushikigaisha-seizou-no-gyouza-wo-gakkoukyuushoku-nado-ni-teikyou.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 1,
        title: "2026年度 安芸高田市生徒議会の開催",
        summary:
          "中学校生徒のまちづくりへの参画を目的に、11月11日（水）14時〜15時45分、安芸高田市役所本庁第2庁舎3階議場で生徒議会を開催する。生徒から見た「まちづくり」「市政運営」「地域課題の解決」を主題に、市内6中学校の生徒14名（各校議員役2名及び議長役2名）が模擬議会形式で市長に質問・提案を行う。議会の一般質問通告方式に準じ、1校1問で実施する。傍聴は自由。市長は、生徒議会を意見を聞くだけの場に終わらせず、提案を実際の取り組みにつなげ、その結果を生徒に返していく実効性のある取り組みにしたいと述べた。意見や提案を施策等に反映させ、生徒の更なる意見表明につながる好循環を創り出していく。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/65/28/652889d3-1494-4c4e-9bcb-1a1214196524/shiryou-2_2026nendo-_aki-takadashi-seito-gikai-no-kaisai.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 2,
        title: "地域おこし協力隊 活動報告会",
        summary:
          "市内で活動する7名の地域おこし協力隊が、11月21日（土）10時〜12時に向原生涯学習センターみらいで活動報告会を開催する。参加費無料。報告者は岡本隊員（事業承継推進チャレンジ）、椎葉隊員（神楽門前湯治村のテナント活用チャレンジ）、松川隊員（高校魅力化推進チャレンジ・向原高校）、下林隊員（高校魅力化推進チャレンジ・吉田高校）、寺内隊員（生桑地区の地域振興チャレンジ）、長門隊員（伝統と耕作放棄地を活用したまちづくり）、中川隊員（循環型社会の実現に向けたフィールドでの実践〜起業へ）。隊員自らが、それぞれ取り組んできたことや地域との関わり、これまでの成果やこれから目指すことを発表し、11時30分からは隊員との交流会も行う。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/33/d3/33d36107-9a14-484d-a2a7-2c97070a294f/shiryou-3_chiiki-okoshi-kyouryoku-tai-_katsudouhoukoku-kai-_.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/1a/1a/1a1ae7b5-4f50-4da3-a7af-420d176ed9b2/shiryou-3-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 3,
        title: "芸備線サイクルトレインの開催",
        summary:
          "芸備線沿線4市（広島市・安芸高田市・三次市・庄原市）で構成する芸備線対策協議会の主催で、芸備線の利用促進と沿線市町の魅力発信を目的としたサイクリングイベント「芸備線サイクルトレイン」を11月22日（日）に開催する。三次駅または狩留家駅から芸備線の貸切列車に乗り吉田口駅まで移動し、経験者向けの51.8キロコースと初心者向けの26.2キロコースに分かれて市内を走行する。初心者向けコースでは吉田口駅で電動アシスト付自転車をレンタルできる。プロ自転車ロードレースチーム「ヴィクトワール広島」の選手も参加する。参加費は3,000円（運賃・昼食代込み）、定員は50名（初心者向け20名、経験者向け30名）。申し込みの詳細は市ホームページやチラシで案内する。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/83/0a/830a310f-ad87-4340-b4ac-9027b9f06d1e/shiryou-4_geibisen-saikurutoreinno-kaisai-_.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/cd/43/cd438294-96ef-4b62-9f29-ebc621638425/shiryou-4-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 4,
        title: "ハレ舞台〜広島広域都市圏〜",
        summary:
          "市長が会長を務める広島広域都市圏協議会「神楽」まち起こし協議会の主催で、子ども神楽を中心としたイベント「ハレ舞台〜広島広域都市圏〜」を11月28日（土）10時から（開場9時30分）広島駅南口地下広場で開催する。予約不要・鑑賞無料。神楽の後継者育成を目的に一昨年度から開催しており、子どもたちが日頃の練習の成果を披露するとともに、互いの舞を通じて刺激を受ける場となっている。出演は伊賀和志子ども神楽団（三次市）、出羽子ども神楽団（邑南町）、大塚子ども神楽団（北広島町）、比婆荒神神楽保存会（庄原市）、白谷神楽社中（吉賀町）、亀山子供神楽（広島市）、三谷神楽キッズ（益田市）。今年度から新たに庄原市が参画した。会場では広島広域都市圏内の特産品を販売する観光物産展も同時開催する。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/17/a5/17a501d0-b6ff-400f-8462-a0ac3f3a21d4/shiryou-5_hare-butai-hiroshima-kouiki-toshiken.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/c4/5d/c45ddb7a-1739-4eb1-a47c-79f3bf83af42/shiryou-5-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 5,
        title: "中山間地域と都市部がつながるフェスタ ひろしま",
        summary:
          "中山間地域の課題解決に向けて、地域と継続的かつ多様な形で関わる都市部等の「関係人口」の拡大に向けた機運を高めるため、広島県の主催で「中山間地域と都市部がつながるフェスタ ひろしま」が11月21日（土）に開催される。屋内イベントは13時〜16時に三次市民ホールきりり大ホールで、入場無料。スペシャルトークショーには福岡ソフトバンクホークス元監督の工藤公康さんがゲストとして登場し、ソトコト編集長の指出一正さんをファシリテーターに、横田美香広島県知事と対談する。工藤さんは神奈川県に住みながら山梨県に畑を持ち、関係人口として通っている。ほかに県内の市長・町長等による地域の“宝”を紹介するプレゼンテーションや、関係人口創出の取組事例紹介も行われる。同日11時〜16時30分には同会場の駐車場で、県内各地の「食・もの・人」が集まるマルシェも開催される。安芸高田市も参加し、市長によるプレゼンテーションとマルシェへの出展を行う。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/4e/0d/4e0dce49-e377-4f2d-a232-d1efc6795e21/shiryou-6_nakayama-kan-chiiki-to-toshibu-gatsunagarufesuta-_hiroshima-_.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/d5/0c/d50c91f6-5400-40c8-b417-e727c75c3b77/shiryou-6-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 6,
        title: "ふるさと納税返礼品紹介：株式会社八千代興産",
        summary:
          "寄附者から寄せられた「妊婦や乳幼児に優しいまちづくりをお願いします」というコメントに対し、市長は、妊娠届出時からネウボラあきたかたを中心に妊婦相談・母乳相談・マタニティ教室などを実施し、妊娠期から出産後まで切れ目のない支援に取り組んでいること、妊婦支援給付による経済的負担の軽減や子育てアプリ「あきたかた」を活用した情報発信にも取り組んでいることを紹介し、今後も必要な支援を必要な時に確実に受けられるよう情報発信と相談体制を一層充実させると述べた。今月の返礼品紹介は、八千代町の豊かな自然環境を生かして純国産すっぽんの養殖・加工・販売を行う株式会社八千代興産。すっぽんの産卵から飼育・商品化までを自社で管理し、できるだけ自然に近い環境で育てている。返礼品の「八千代すっぽん鍋セット」は、食べやすく加工した切り身と、甲羅を煮込んで仕上げた特製コラーゲンスープのセットで、家庭で本格的なすっぽん鍋を楽しめる。",
        turns: [],
      },
      {
        itemType: "qa",
        orderIndex: 7,
        title: "餃子の給食提供日の取材対応について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "中国新聞",
            content:
              "当日取材したいのですが、各テレビや新聞がバラバラに、例えば吉田や美土里などの小学校に個別に行っていいのか、それとも井辻食産さんの関係者もいらっしゃるような1か所をセッティングしていただけるのか教えてください。",
            orderIndex: 0,
          },
          {
            speaker: "secretariat",
            speakerName: "教育総務課",
            content:
              "学校の設定についてはまだ検討していませんでしたので、この後調整をさせていただいて、ご連絡させていただくということでよろしいでしょうか。",
            orderIndex: 1,
          },
          {
            speaker: "reporter",
            speakerName: "中国新聞",
            content:
              "各社の意向もあるかもしれませんが、うちはできれば子どものコメントも欲しいので、小学校の高学年ぐらいがいいという希望があります。他のテレビなどが幼稚園がいいということであれば、色々と希望を聞いていただけたらと思います。",
            orderIndex: 2,
          },
          {
            speaker: "secretariat",
            speakerName: "教育総務課",
            content: "承知しました。",
            orderIndex: 3,
          },
        ],
      },
      {
        itemType: "qa",
        orderIndex: 8,
        title: "活動報告会に登壇する協力隊員の活動年数について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "中国新聞",
            content:
              "報告者のそれぞれが今何年目かを教えていただけますか。",
            orderIndex: 0,
          },
          {
            speaker: "secretariat",
            speakerName: "政策企画課",
            content:
              "岡本隊員、椎葉隊員、松川隊員、下林隊員が2年目を終えて、今3年目に入っている者でございます。寺内隊員が今年で1年目だったかと思います。手元に細かい数字がないのですが、長門隊員が2年目、中川隊員が1年が終わったところということになろうかと思います。詳細につきましては、後ほど資料を提供させていただきます。",
            orderIndex: 1,
          },
        ],
      },
    ],
  },
  {
    slug: "2026-11-24",
    title: "令和8年11月 市長定例記者会見",
    heldAt: "2026-11-24",
    youtubeUrl: "https://www.youtube.com/watch?v=_ndx79pqQTs",
    status: "published",
    items: [
      {
        itemType: "announcement",
        orderIndex: 0,
        title: "ホテル進出の決定（冒頭報告）",
        summary:
          "市長は就任以来、まちのにぎわい創出・地域経済の活性化・雇用の創出を重要な政策課題として企業誘致に取り組んできた。中でも特に力を入れてきたホテル誘致について、関係者との協議・調整を重ねた結果、ホテル進出が実現する運びとなったと報告した。進出するのは大分市に本社を置き「ホテルAZ」ブランドを全国展開する株式会社アメイズで、広島県内では3店舗目となる。市長は、長年の課題であった宿泊機能の充実につながり、地域経済の活性化や交流人口の拡大、雇用創出にも大きく寄与すると期待を述べた。計画概要や今後のスケジュールは、定例記者会見終了後に同社社長を招いて開く共同の臨時記者会見で説明するとした。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 1,
        title: "生徒議会の開催報告（冒頭報告）",
        summary:
          "先日開催した生徒議会には市内中学校の生徒が参加し、まちづくりや地域課題について様々な質問・提案があった。市長は、生徒たちが地域の現状や課題をしっかり調べ、自分の考えを持って質問・提案したことに、その着眼点や問題意識の高さに大変感心したと述べた。提案は意見を聞くだけで終わらせず、取り組みにつなげられるものは積極的に市政へ反映し、その結果や進捗を生徒に返していくとした。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 2,
        title: "萩時代まつりへの参加（冒頭報告）",
        summary:
          "11月15日（日）に山口県萩市で開催された萩時代まつりに参加した。毛利輝元公ゆかりの天樹院での行事に参列した後、萩時代パレードでは毛利元就公役として時代衣装を身にまとい行列に加わった。市長は、毛利元就公が本拠を置いた安芸高田市と、その孫である毛利輝元公が築いた城下町・萩市は時代を超えて歴史と文化で結ばれているとし、今後も毛利氏ゆかりのまち同士として萩市との交流を大切にしながら、歴史文化を通じたつながりを深め、本市の魅力発信と地域の活性化につなげていくと述べた。",
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 3,
        title: "（仮称）安芸高田市可愛公園に係る地域ワークショップの開催",
        summary:
          "第3次総合計画に基づく重点プロジェクトの推進に向け、市民交流と地域のにぎわい創出を目的に「（仮称）安芸高田市可愛公園」と「道の駅三矢の里あきたかた関係人口案内所」の整備を検討しており、利用者の声を聞く地域ワークショップを計5回開催する。可愛公園ワークショップは12月16日（水）18時30分〜20時（道の駅三矢の里あきたかた ファーマーズ・レストラン安芸高田）と2027年1月16日（土）10時〜11時30分（マルシンクリスタルアージョ小ホール）、関係人口案内所ワークショップは12月17日（木）18時30分〜20時（ファーマーズ・レストラン安芸高田）と1月16日（土）13時30分〜15時（マルシンクリスタルアージョ小ホール）。各テーマの2回は同じ内容。対象は市民、市内に通勤・通学している方、市を応援している方などで、年齢制限はない。このほか、道の駅関係人口案内所で地域の魅力発信等に関わってみたい地域の団体や市内外の事業者等を対象とした「プレイヤーワークショップ」を12月21日（月）18時30分〜20時30分にファーマーズ・レストラン安芸高田で開催する。参加無料で、チラシのQRコードから各開催日前日の17時までに申し込む。参加できない方向けのアンケートも実施しており（回答締め切り1月16日）、回答者から抽選で10名に市の特産品（2,000円相当）が当たる。いただいた意見は施設の具体的な整備計画や運営の検討に活用する。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/db/27/db270822-739d-4d84-bf71-5a048b5e764e/shiryou-1_kashou-aki-takadashi-kawai-kouen-ni-kakaru-chiiki-wa-kushoppuno-kaisai.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/b9/68/b9681d2d-5b38-4fb3-94b4-2723cfe2da1f/shiryou-1-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 4,
        title: "デジタルワーク入門セミナー",
        summary:
          "デジタル分野で活躍する人材の育成と多様な働き方の実現に向け、子育て世代や在宅ワークを希望する方、Web制作に興味のある方などを対象に、フリーランスの基本や成功のポイント、副業・パラレルワークについて解説するセミナーを開催する。日時は12月12日（土）13時30分〜15時30分、会場はクリスタルアージョ4階研修室402。対象は安芸高田市在住の方で、定員60人（先着順）、参加無料（要申込）。講師はスマートワーク株式会社代表取締役の吉田徹氏。お子様連れでの参加も歓迎で、小さな子どもが泣き出した場合などにも参加を続けられるよう、別の部屋で視聴できる環境を用意する。2027年1月〜2月には計3回（約12時間）のデジタルワーク体験講座の開催を予定しており、今回のセミナー参加者から先行して希望者を募る。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/64/a5/64a59892-3e62-4376-b937-6795925799d2/shiryou-2_dejitaruwa-ku-nyuumon-semina-.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/6f/7f/6f7f64cb-33b5-4f64-8d28-f70904bdf759/shiryou-2-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 5,
        title: "「毛利城郭サミット 2026」を初開催",
        summary:
          "安芸高田市歴史民俗博物館の第6回公開講座として、毛利氏ゆかりの城郭をテーマとした初の歴史トークイベント「毛利城郭サミット 2026」を12月6日（日）13時〜16時（開城12時20分）にマルシンクリスタルアージョ小ホールで開催する。毛利氏の本拠地である安芸高田市に広島市・北広島町・岩国市などの専門家が集まり、秋本哲治氏（安芸高田市歴史民俗博物館）「毛利三兄弟の居城」、佐々木直彦氏（戦国の庭歴史館）「新発見！謎の城、加計山城」、松岡智訓氏（岩国徴古館）「岩国城の最新研究」、本田美和子氏（広島城）「新史料から見える広島城天守」の4つの報告と意見交換・質疑応答を行う。ゲストはお城映像クリエイターの堀切凡夫氏で、各報告では城跡を撮影したオリジナルのドローン映像を上映する。会場には関係自治体などのPRコーナーも設置する。定員150人（事前申込制）、参加費500円（博物館入館料を含む。中学生以下無料）。申し込みは博物館のウェブサイト「お問い合わせ」・窓口・電話（0826-42-0070）で受け付ける。来年度以降も自治体を変えて継続する予定で、12月19日には横浜市で開かれるお城EXPOの会場内で出張版も開催する予定。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/45/75/4575f4e1-51d4-49ab-8c2a-75e79e88a2a7/shiryou-3_mouri-joukaku-samitto-_2026wo-hatsu-kaisai.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/63/51/63513d0a-72bc-479c-8a02-3ed31700d26c/shiryou-3-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 6,
        title: "2026年度あきたかた二十歳のつどい",
        summary:
          "成人に改めて大人としての自覚を促し、祝い励ます機会として「あきたかた二十歳のつどい」を2027年1月10日（日）14時から（受付13時から）マルシンクリスタルアージョ大ホールで開催する。主催は安芸高田市教育委員会。対象は2006年4月2日〜2007年4月1日生まれで、本市に住民票がある方、市内の小学校・中学校を卒業した方、市内の高等学校を卒業した方のいずれかに該当する方で、対象人数は304人（高等学校卒業者を除く）。式典の後、記念行事として甲田町を拠点に活動するデュオによるコンサートと、市内およびゆかりのある企業から寄せられた協賛品の抽選会、記念写真撮影などを行う。また、10年後の自分や家族・友人に宛てたメッセージを市民文化センター内で保管し、10年後に公開する「10年タイムカプセル」も実施する。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/26/22/26226fe7-137b-4205-be0d-d9c4ae58dc1d/shiryou-4_2026nendo-akitakata-hatachi-notsudoi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 7,
        title: "元就の里eスポーツ大会2026の開催",
        summary:
          "4回目となる「元就の里eスポーツ大会2026」を12月19日（土）にマルシンクリスタルアージョ大ホールで開催する（開場12時30分、開会式13時30分、試合開始13時40分）。主催は元就の里文化・スポーツ事業実行委員会（事務局：教育委員会生涯学習課）、協力は安芸高田市商工会青年部。種目はこの夏のアジア大会でもeスポーツ種目として使用された「ぷよぷよeスポーツ」。対象は小学生以上で、定員は先着64人、参加無料。今回は部門を分けず、1試合を4人で行い1位の人が勝ち上がる方式とする。成績優秀者には賞金がある。申し込みは市ホームページまたはチラシのQRコードから12月11日（金）17時まで。中央図書館では12月13日まで体験コーナーを設置している。",
        resourceUrls: [
          {
            label: "資料",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/10/5d/105db77b-0878-42aa-9885-21341b1c2f0f/shiryou-5_motonari-no-sato-esupo-tsu-taikai-2026_no-kaisai.pdf",
          },
          {
            label: "チラシ",
            url: "https://www.akitakata.jp/akitakata-media/filer_public/05/5b/055b5d55-6a09-4524-8bf9-caf8e5c9095a/shiryou-5-2_chirashi.pdf",
          },
        ],
        turns: [],
      },
      {
        itemType: "announcement",
        orderIndex: 8,
        title: "ふるさと納税返礼品紹介：サイコー物産（広島熟成どり）",
        summary:
          "寄附者から寄せられた「主人の故郷の安芸高田市、出身高校が廃校になるそうです。子供も少なくなり高齢化が進んでいるのかなと思います。少しでも福祉の充実を希望しております」というコメントに対し、市長は、向原高校の募集停止は卒業生や在校生、地域の皆様にとって大変寂しいことであり、市としても大変重く受け止めていると述べた。学校は子どもたちの学びの場であると同時に地域のつながりや活力を支える大切な存在であるとし、少子化・高齢化が進む中、教育環境をはじめ医療・介護・移動支援など安心して暮らし続けるための環境を整え、世代を問わず誰もが住み慣れた地域で安心して暮らせるまちづくりに取り組むとした。今月の返礼品紹介は、直営農場での鶏の飼育から加工・販売までを一貫して行うサイコー物産の「広島熟成どり」。本市のふるさと納税で年間を通じて最も多くの寄附が寄せられている返礼品で、解体前に骨付きのまま低温で熟成させることで、骨を外す際に筋繊維が傷つきにくくなり、鶏肉本来の旨味を引き出している。特にむね肉は脂が少なくあっさりした味わいながら、熟成によってパサつきにくく、しっとりとした食感が特徴。もも肉・ささみ・手羽元もそろえており、大容量のものが中心で、クリスマスや年末年始の集まりにも勧めた。会見では、むね肉を使ったチキンカツを市長が試食した。",
        turns: [],
      },
      {
        itemType: "qa",
        orderIndex: 9,
        title: "eスポーツ大会の賞金について",
        summary: null,
        turns: [
          {
            speaker: "reporter",
            speakerName: "読売新聞",
            content:
              "賞金が出るということですが、上位何名が対象で、金額はいくらでしょうか。",
            orderIndex: 0,
          },
          {
            speaker: "secretariat",
            speakerName: "生涯学習課",
            content:
              "上位1位・2位・3位に賞金を用意しております。金額は1位が1万円、2位が5,000円、3位が3,000円となっております。",
            orderIndex: 1,
          },
          {
            speaker: "reporter",
            speakerName: "読売新聞",
            content: "小学生が入賞した場合も現金を渡すのですか。",
            orderIndex: 2,
          },
          {
            speaker: "secretariat",
            speakerName: "生涯学習課",
            content: "はい、小学生の場合も現金をお渡しするようにしています。",
            orderIndex: 3,
          },
        ],
      },
    ],
  },
];

async function seedPressConferences() {
  const supabase = createAdminClient();
  console.log("🎤 市長記者会見データの投入を開始します...");

  for (const pc of DATA) {
    const { data: existing } = await supabase
      .from("press_conferences")
      .select("id")
      .eq("slug", pc.slug)
      .maybeSingle();

    if (existing) {
      console.log(`⏭️  スキップ（既存）: ${pc.slug}`);
      continue;
    }

    const { data: pcData, error: pcError } = await supabase
      .from("press_conferences")
      .insert({
        slug: pc.slug,
        title: pc.title,
        held_at: pc.heldAt,
        youtube_url: pc.youtubeUrl,
        status: pc.status,
      })
      .select("id")
      .single();

    if (pcError || !pcData) {
      console.error(`❌ 会見の挿入失敗: ${pc.slug}`, pcError);
      continue;
    }

    for (const item of pc.items) {
      const { data: itemData, error: itemError } = await supabase
        .from("press_conference_items")
        .insert({
          press_conference_id: pcData.id,
          item_type: item.itemType,
          order_index: item.orderIndex,
          title: item.title,
          summary: item.summary,
          resource_urls: item.resourceUrls ?? [],
        })
        .select("id")
        .single();

      if (itemError || !itemData) {
        console.error(`❌ アイテムの挿入失敗: ${item.title}`, itemError);
        continue;
      }

      if (item.turns.length > 0) {
        const { error: turnsError } = await supabase
          .from("press_conference_turns")
          .insert(
            item.turns.map((turn) => ({
              press_conference_item_id: itemData.id,
              speaker: turn.speaker,
              speaker_name: turn.speakerName,
              content: turn.content,
              order_index: turn.orderIndex,
            }))
          );

        if (turnsError) {
          console.error(
            `❌ ターンの挿入失敗: ${item.title}`,
            turnsError
          );
        }
      }
    }

    console.log(`✅ 投入完了: ${pc.slug} (${pc.title})`);
  }

  console.log("🎉 完了しました");
}

seedPressConferences().catch(console.error);
