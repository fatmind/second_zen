/**
 * 径山寺大慧禅修 2024年第14期 真实行历
 * 2024.09.18（周三）- 2024.09.20（周五）
 */

export interface ScheduleItem {
  dayOffset: number;         // 0=第一天, 1=第二天, 2=第三天
  time: string;              // "HH:mm"
  endTime?: string;          // "HH:mm"（可选）
  item: string;              // 活动名称
  location: string;          // 地点
  action: string;            // AI 的外在行为描述（用于时间轴展示）
  detail: string;            // 活动具体介绍（背景知识、仪轨细节、文化内涵）
  isGroup: boolean;          // 是否集体活动（可触发社交暗涌）
  socialProbability: number; // 社交互动触发概率 0-1
}

export const RETREAT_SCHEDULE: ScheduleItem[] = [
  // ==================== 第一天 9.18 周三 农历八月十六 ====================
  {
    dayOffset: 0, time: "13:00", endTime: "15:00",
    item: "报到", location: "客堂",
    action: "背着行囊在客堂排队登记，领取海青和号牌，打量着这座千年古寺",
    detail: "学员携带身份证件前往客堂登记，领取海青（居士服）、号牌及禅修手册。法师简要介绍寮房位置、斋堂路线及基本注意事项。男女众分别安排在不同寮房区域。径山寺海拔近400米，初秋的山间空气清冽，满目翠竹。",
    isGroup: false, socialProbability: 0,
  },
  {
    dayOffset: 0, time: "15:40", endTime: "16:00",
    item: "开班仪式", location: "普觉讲堂",
    action: "端坐在普觉讲堂中，聆听监院法师宣布禅修班正式开始",
    detail: "全体学员于普觉讲堂集合，由监院法师主持开班。法师致欢迎词，介绍径山寺历史——作为临济宗杨岐派祖庭、南宋\"五山十刹\"之首，以及\"茶禅一味\"发源地的地位。随后宣布三天禅修规约：全程止语、手机静音、过堂依仪轨、作息依板声。",
    isGroup: true, socialProbability: 0.3,
  },
  {
    dayOffset: 0, time: "16:00", endTime: "16:45",
    item: "寺院基本礼仪讲解", location: "普觉讲堂",
    action: "认真记录法师讲解的寺院基本礼仪——合掌、问讯、过堂规矩",
    detail: "学习汉传佛教基本礼仪：合掌的正确手势（十指并拢、掌心微空、举至胸前）、问讯（半拜）和礼佛（五体投地）的动作要领、进出殿堂的规矩（左进右出、不踩门槛）、过堂用斋仪轨（\"龙含珠、凤点头\"的持碗筷方式，添菜时用筷子示意多少）以及经行时的步伐节奏。",
    isGroup: true, socialProbability: 0.4,
  },
  {
    dayOffset: 0, time: "17:00",
    item: "药石（晚餐）", location: "五观堂三楼",
    action: "第一次体验过堂，端身正坐，依照仪轨默默用斋，碗筷不许出声",
    detail: "汉传佛教中晚餐称\"药石\"，意为以食物为药、疗饥渴之疾（因佛制过午不食，晚餐属方便开许）。过堂时端身正坐，碗筷轻放不出声。行堂师兄依次添菜添饭，学员用筷子在碗上方示意需要的量。食毕以开水涮碗饮下，不留残余，体现\"惜福\"精神。五观堂之名取自《食存五观》。",
    isGroup: true, socialProbability: 0.6,
  },
  {
    dayOffset: 0, time: "17:55", endTime: "19:00",
    item: "行禅及拜忏", location: "寺院内",
    action: "跟随大众在寺院内缓步经行，随后五体投地拜忏",
    detail: "行禅是将禅修融入行走中的修行方式。学员跟随法师在寺院古道上缓步经行，每一步保持觉知——提起、移动、落下，专注于脚底与大地的接触。随后进行拜忏，以五体投地的方式礼拜佛陀，忏悔身口意三业。在反复的起立、弯腰、跪下、伏地、起立中，调伏身心的傲慢与散乱。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 0, time: "19:00", endTime: "19:30",
    item: "认识径山（观看纪录片）", location: "普觉讲堂",
    action: "在讲堂观看径山寺历史纪录片，了解这座禅宗祖庭的千年传承",
    detail: "观看径山寺纪录片，了解这座始建于唐天宝年间（742年）的千年古刹。径山寺由法钦禅师开山，南宋时大慧宗杲禅师在此弘扬\"看话禅\"，影响深远。日本僧人圆尔辩圆、南浦绍明先后来此求法，将径山茶宴带回日本，演变为日本茶道，故径山被誉为\"日本茶道之源\"。2022年径山寺入选世界文化遗产。",
    isGroup: true, socialProbability: 0.2,
  },
  {
    dayOffset: 0, time: "19:50", endTime: "20:50",
    item: "禅修入门", location: "四众禅堂",
    action: "在禅堂蒲团上盘腿，跟随禅师学习数息观，调整坐姿和呼吸",
    detail: "禅师指导坐禅基础——七支坐法：双盘或单盘（初学者可散盘）、双手结定印（右掌在下左掌在上、两拇指相触）、脊柱正直如叠钱、双肩自然放松、舌抵上腭、双目微闭垂帘、气沉丹田。先修数息观：从一数到十再回一，反复循环，若中间走神则从一重来。杂念起时不随不拒，如看天上云来云去。初学者以半炷香（约20分钟）为一坐。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 0, time: "21:00",
    item: "暮鼓晨钟", location: "钟鼓楼下",
    action: "伫立在钟鼓楼下，聆听108声暮钟在山间回荡",
    detail: "佛寺\"晨钟暮鼓\"是千年传统。暮时先击鼓后敲钟，钟声108响，对应众生108种烦恼——每敲一声便灭一分烦恼。钟声伴随偈语：\"闻钟声，烦恼轻，智慧长，菩提增。\"径山寺的铜钟铸于明代，声音浑厚悠远，在山谷间回荡数十秒方歇。学员伫立钟楼下，在秋夜的凉风中静心感受。",
    isGroup: true, socialProbability: 0.2,
  },
  {
    dayOffset: 0, time: "21:30",
    item: "养息（就寝）", location: "宝积殿",
    action: "在简朴的通铺上躺下，听着山寺的虫鸣和远处的流水声",
    detail: "禅修期间的就寝称\"养息\"。通铺住宿，枕头和被褥简朴。入睡前可做\"吉祥卧\"——右胁而卧、右手垫在右颊下、左手自然放在身侧，这是佛陀的卧姿。寮房内严格止语、不用手机。山寺的夜极静，只有虫鸣、风声和偶尔的流水声。初秋的径山夜间气温约15-18度，需盖好薄被。",
    isGroup: false, socialProbability: 0,
  },

  // ==================== 第二天 9.19 周四 农历八月十七 ====================
  {
    dayOffset: 1, time: "04:50",
    item: "起床集合", location: "释迦宝殿门口",
    action: "被凌晨的打板声惊醒，黑暗中摸索着穿好海青，揉着眼走到殿前集合",
    detail: "清晨打板声起，称\"起板\"——板声在寺院回廊中依次传递，\"啪、啪、啪\"的节奏由慢渐快，是丛林千年来的作息信号。此时天色未明，山间薄雾弥漫。学员闻板即起，在黑暗中梳洗、穿好海青，摸索着前往释迦宝殿门口集合。四点多的径山，清凉入骨。",
    isGroup: false, socialProbability: 0,
  },
  {
    dayOffset: 1, time: "05:00",
    item: "早课共修", location: "释迦宝殿",
    action: "站在大殿中跟随僧众诵读早课经文，木鱼声声，梵呗悠扬",
    detail: "随常住僧众一同参加每日早课。汉传佛教早课内容包括《楞严咒》（被誉为\"咒中之王\"）、《大悲咒》、《十小咒》及《心经》等。维那师领腔，大众跟随。木鱼节奏统一全场，引磬标记段落。虽然学员未必能跟上经文，但在数十人齐声梵呗中，能感受到一种超越语言的共修力量。",
    isGroup: true, socialProbability: 0.3,
  },
  {
    dayOffset: 1, time: "06:00",
    item: "过早堂（早餐）", location: "五观堂三楼",
    action: "过堂用早粥，一碗白粥配三碟小菜，安静而缓慢地吃完",
    detail: "早餐过堂，通常为白粥配酱菜、花生、腐乳等小碟。\"五观堂\"之名取自佛制用斋前须存五种观想：一、计功多少量彼来处；二、忖己德行全缺应供；三、防心离过贪等为宗；四、正事良药为疗形枯；五、为成道业应受此食。吃得安静而专注，是一种\"食禅\"的修行。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 1, time: "07:00", endTime: "08:30",
    item: "巡礼寺院", location: "寺院各殿堂",
    action: "跟随法师参拜径山寺各处殿堂，了解每座殿堂的供奉和历史",
    detail: "跟随法师依次参拜径山寺各殿堂：天王殿（弥勒菩萨笑迎八方、韦驮菩萨护法、四大天王守护）、大雄宝殿（释迦牟尼佛、文殊普贤菩萨、十八罗汉）、观音殿、祖师殿（供奉临济宗历代祖师）等。径山寺依山势层层而建，沿途竹林幽深、溪水潺潺。法师讲解每座殿堂的佛教文化内涵和径山寺独特的禅宗传承。",
    isGroup: true, socialProbability: 0.6,
  },
  {
    dayOffset: 1, time: "08:50", endTime: "09:50",
    item: "禅茶及开示", location: "宝积居茶室",
    action: "在茶室品饮径山茶，聆听法师关于\"茶禅一味\"的开示",
    detail: "径山茶宴是国家级非物质文化遗产。法师在宝积居茶室亲自冲泡径山茶——产自寺院周围海拔300-700米茶园的绿茶，以\"崇尚自然、追求真味\"著称。法师讲述\"茶禅一味\"的渊源：赵州从谂禅师\"吃茶去\"的公案、径山茶宴东传日本成为茶道之源的历史。品茶时保持正念——观茶汤色泽、闻茶香入鼻、感受茶味在舌尖的细微变化。一杯茶，喝出禅意。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 1, time: "10:00", endTime: "10:45",
    item: "坐禅", location: "四众禅堂",
    action: "在蒲团上端坐一炷香，试图专注于呼吸，和纷飞的杂念作斗争",
    detail: "正式坐禅一炷香（约45分钟）。禅堂规矩严格：入堂后止语、目不斜视、放下一切。以昨晚所学数息观为基础方法，专注于呼吸的进出。杂念来时不压制、不跟随，觉察到走神后轻轻拉回。堂主（维那师）会在禅堂巡视，以香板轻拍昏沉者的肩膀以示警策。坐毕\"开静\"——引磬一声，缓缓睁眼，轻轻活动四肢再起身。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 1, time: "11:00",
    item: "过午堂（午餐）", location: "五观堂三楼",
    action: "午斋过堂，今天的素菜有红烧冬瓜、清炒时蔬和一碗汤",
    detail: "午斋是一天中最正式的一餐，丛林中称\"过午堂\"。素斋通常有三菜一汤，由斋堂师兄自制。过堂仪轨完整：先念供养偈（\"供养清净法身毗卢遮那佛、圆满报身卢舍那佛、千百亿化身释迦牟尼佛……\"），用斋时保持止语和正念，食毕念结斋偈并回向。寺院素食讲究\"原味\"，不用葱蒜韭菜等五辛。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 1, time: "11:30", endTime: "13:30",
    item: "午休", location: "宝积殿内",
    action: "回到通铺小憩，听着窗外鸟鸣和远处的钟声",
    detail: "午后休息养神。可在通铺小憩或在寮房内静坐。寺院午后格外安静，只闻竹林中的鸟鸣、远处的溪流声和偶尔的风铃声。径山寺被万亩竹海环抱，午后阳光透过竹叶在窗户上投下斑驳光影。这两小时的宁静是一天修行中难得的放松时光。",
    isGroup: false, socialProbability: 0,
  },
  {
    dayOffset: 1, time: "13:40", endTime: "14:50",
    item: "坐禅", location: "四众禅堂",
    action: "午后坐禅，昏沉和散乱轮番袭来，努力保持觉知",
    detail: "午后坐禅是对定力的考验——饭后身体放松、最易昏沉。这一坐约70分钟，中间会\"行香\"（起身在禅堂内缓步行走一圈以活动筋骨）。禅师可能开示对治昏沉的方法：睁大眼睛、挺直腰杆、将注意力拉回方法上；散乱时则放松身体、微微低眉、让呼吸变得更细更慢。修行就在这昏沉和散乱的拉扯中。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 1, time: "15:00", endTime: "15:40",
    item: "晚课", location: "释迦宝殿",
    action: "参加晚课诵经，暮色渐浓，殿堂里烛光摇曳",
    detail: "随僧众参加每日晚课。晚课内容包括《阿弥陀经》（描述西方极乐世界的庄严）、蒙山施食（以咒力加持食物布施饿鬼道众生）、普贤行愿品偈颂、三皈依及大回向。暮色渐浓，大殿内烛光摇曳，梵呗声在殿堂穹顶回荡。晚课的基调比早课更沉静、更具内省意味。",
    isGroup: true, socialProbability: 0.3,
  },
  {
    dayOffset: 1, time: "15:50", endTime: "16:50",
    item: "静心抄经", location: "抄经室",
    action: "研墨提笔，一笔一划抄写经文，字迹从潦草慢慢变得工整",
    detail: "以毛笔或硬笔抄写《心经》——全文仅260字，却是六百卷《大般若经》的精华浓缩。\"色不异空，空不异色\"、\"心无挂碍，无挂碍故，无有恐怖\"。抄经前须净手、端坐、调息，以恭敬心一笔一划书写。抄经是\"动中禅\"——专注于笔尖与纸张的接触，让心安住于每一个笔画当下。完成后在抄经末尾写上回向文。",
    isGroup: false, socialProbability: 0,
  },
  {
    dayOffset: 1, time: "17:00",
    item: "药石（晚餐）", location: "五观堂三楼",
    action: "傍晚用斋，简朴的素食吃起来竟然格外有味道",
    detail: "第二天的药石。经过一整天密集的修行——坐禅、行禅、诵经、抄经，身体虽疲惫但心渐趋宁静。寺院素食取材简单却用心烹制，此刻吃来别有滋味。过堂时手中碗筷的动作已比昨天熟练了许多，不用刻意也能做到轻放无声。",
    isGroup: true, socialProbability: 0.4,
  },
  {
    dayOffset: 1, time: "17:45", endTime: "18:35",
    item: "行禅及拜忏", location: "释迦宝殿",
    action: "夕阳下沿着古道经行，随后在大殿内拜忏",
    detail: "第二次行禅与拜忏。经过一天的修习，步伐比昨天更沉稳，对脚下每一步的觉知更清晰。夕阳穿过殿堂窗棂洒在地面上。拜忏时身体与呼吸配合更加协调——起身时吸气，弯腰时呼气，额头触地时全身放松。有学员开始体会到\"身心合一\"的滋味。",
    isGroup: true, socialProbability: 0.5,
  },
  {
    dayOffset: 1, time: "18:45", endTime: "19:15",
    item: "诵读《金刚经》", location: "抄经室",
    action: "端坐诵读《金刚经》，\"凡所有相皆是虚妄\"在殿堂回荡",
    detail: "集体诵读《金刚般若波罗蜜经》，全文约五千余字。《金刚经》是禅宗最重要的经典之一，六祖慧能因闻\"应无所住而生其心\"而开悟。经中名句在众人齐诵中格外震撼：\"凡所有相，皆是虚妄\"、\"过去心不可得，现在心不可得，未来心不可得\"。径山寺大慧宗杲禅师常以此经开示学人，\"金刚\"喻智慧能断一切烦恼。",
    isGroup: true, socialProbability: 0.3,
  },
  {
    dayOffset: 1, time: "19:15", endTime: "20:50",
    item: "佛学讲座", location: "抄经室",
    action: "聆听法师讲解禅宗公案和日常修行的方法",
    detail: "法师开讲佛学专题——可能涉及径山寺最核心的禅法\"看话禅\"：由大慧宗杲禅师（1089-1163）所创，主张参究一个\"话头\"（如\"念佛是谁？\"、\"万法归一，一归何处？\"），不用逻辑分析，只是全身心投入这个\"疑情\"。法师还可能讲解经典禅宗公案：赵州\"狗子无佛性\"、云门\"干屎橛\"、百丈\"野狐禅\"等，在笑声和沉思中体悟禅的活泼与深邃。",
    isGroup: true, socialProbability: 0.3,
  },
  {
    dayOffset: 1, time: "21:00",
    item: "听钟礼拜", location: "钟楼下",
    action: "在钟楼下听暮钟108声，每听一声便低头一拜",
    detail: "再次聆听108声暮钟。与第一天相比，此时的心境已有不同——从新奇好奇变为安宁沉静。暮钟有\"叩钟偈\"：\"愿此钟声超法界，铁围幽暗悉皆闻。闻尘清净证圆通，一切众生成正觉。\"每听一声钟响便一拜，在钟声与礼拜的节奏中，一天的修行画上句号。秋夜的径山，星空清朗。",
    isGroup: true, socialProbability: 0.2,
  },

  // ==================== 第三天 9.20 周五 农历八月十八 ====================
  {
    dayOffset: 2, time: "04:45",
    item: "起床集合", location: "无柜轩门口",
    action: "最后一天，板声响起时已自然醒来，身体竟已适应了这个节奏",
    detail: "最后一天的起板。经过两天的作息调整，身体已适应四点多起床的节奏，有人甚至在板声前就自然醒来。\"无柜轩\"是径山寺的一处建筑，取\"无所挂碍\"之意。晨起时心境与第一天的手忙脚乱截然不同，穿衣洗漱的动作轻手轻脚、从容有序。",
    isGroup: false, socialProbability: 0,
  },
  {
    dayOffset: 2, time: "05:00",
    item: "早课共修", location: "释迦宝殿",
    action: "最后一次参加早课，经文已能跟上几句，声音融入大众梵呗中",
    detail: "最后一次早课。两天的熏习下，《大悲咒》和《心经》的旋律已耳熟能详，能跟上部分经文的节奏。今天的诵经不再只是\"听\"，而是真正\"参与\"——声音融入大众的梵呗中，体验到\"共修\"的意义：个人的声音微弱，但众人合一时便成洪流。",
    isGroup: true, socialProbability: 0.3,
  },
  {
    dayOffset: 2, time: "06:00",
    item: "过早堂（早餐）", location: "五观堂三楼",
    action: "最后一顿早粥，默默品味着这几天简单饮食带来的清净感",
    detail: "最后一顿早粥。这几天的过堂已从手忙脚乱变成从容自在——什么时候举碗、什么时候放筷、行堂来时怎么示意，都已成为自然反应。简单的白粥咸菜，此刻吃来竟有一种\"至味\"的感觉。也许这就是\"舌根清净\"——当心安静下来，味觉变得敏锐。",
    isGroup: true, socialProbability: 0.4,
  },
  {
    dayOffset: 2, time: "07:30", endTime: "08:40",
    item: "出坡劳作", location: "寺院各殿堂",
    action: "在寺院中扫地、擦拭、搬运，体验\"一日不作一日不食\"",
    detail: "\"一日不作，一日不食\"是百丈怀海禅师立下的丛林清规，这是中国禅宗对世界佛教的独特贡献。出坡内容可能包括：打扫落叶、擦拭殿堂、搬运物资、整理花圃等。关键不在于做什么，而在于\"怎么做\"——每一个弯腰、每一次擦拭都保持觉知，这就是\"动中禅\"。禅宗六祖慧能悟道前就是在碓房舂米。\"砍柴担水，无非妙道。\"",
    isGroup: true, socialProbability: 0.7,
  },
  {
    dayOffset: 2, time: "09:00", endTime: "10:00",
    item: "《径山藏》赏析", location: "普觉讲堂",
    action: "参观镇寺之宝《径山藏》古籍，感受佛法传承的厚重",
    detail: "参观并了解《径山藏》（又称《嘉兴藏》）——明代万历年间（1589年起）在径山寺主持刊刻的大型佛教典籍，历时百余年方成，共收佛典两千余部、一万余卷。这是中国佛教史上最后一部私刻大藏经，采用方册装帧（线装书形式），改变了此前经折装的传统，对日本、韩国佛教界影响深远。法师讲解其刊刻背景、版本价值和文化意义。",
    isGroup: true, socialProbability: 0.3,
  },
  {
    dayOffset: 2, time: "10:10", endTime: "10:50",
    item: "满愿签名", location: "五观堂一楼",
    action: "在纪念册上签名留念，领取结缘品，回顾三天的禅修历程",
    detail: "\"满愿\"意为圆满心愿。学员在禅修纪念册或结业证书上签名留念。法师可能会发放结缘品——念珠、经书、径山茶等。这也是一个非正式的交流时刻，虽然还在止语中，但大家通过眼神和微笑传递着三天共修的默契与感动。",
    isGroup: false, socialProbability: 0,
  },
  {
    dayOffset: 2, time: "11:00",
    item: "过午堂（午餐）", location: "五观堂三楼",
    action: "寺中最后一顿午斋，怀着感恩的心慢慢吃完每一口饭菜",
    detail: "在寺中的最后一顿午斋。三天的过堂已不仅是\"吃饭\"，而成为一种修行体验。带着感恩心品味最后一餐素食——感恩大地生长万物、感恩农人辛勤耕种、感恩斋堂师兄精心烹制。\"饭食已讫，收衣钵，洗足已，敷座而坐\"——《金刚经》开篇描述的，不过如此平常。",
    isGroup: true, socialProbability: 0.4,
  },
  {
    dayOffset: 2, time: "11:30", endTime: "12:30",
    item: "整理内务", location: "宝积殿",
    action: "收拾行囊，叠好被褥，把通铺恢复原样",
    detail: "收拾个人物品，归还海青和号牌。将通铺恢复原样——被褥叠成方正的\"豆腐块\"，枕头放回原位，检查是否有遗漏物品。\"来时干净，走时干净\"，这也是修行的一部分。有人开始不舍这个简朴但宁静的空间。",
    isGroup: false, socialProbability: 0,
  },
  {
    dayOffset: 2, time: "13:30", endTime: "14:30",
    item: "看话禅", location: "四众禅堂",
    action: "最后一次坐禅，参究\"念佛是谁\"的话头，心比初来时安定了不少",
    detail: "体验径山寺最具代表性的禅修法门——看话禅。这是大慧宗杲禅师（1089-1163）在径山弘法时所创，与默照禅（曹洞宗）并列为中国禅宗两大修行路线。方法是参究一个\"话头\"，如\"念佛是谁？\"——不是用思维去分析\"谁在念佛\"，而是将全部注意力放在这个\"谁\"字上，生起一团\"疑情\"。\"大疑大悟，小疑小悟，不疑不悟。\"这是三天禅修中最核心的高阶体验。",
    isGroup: true, socialProbability: 0.4,
  },
  {
    dayOffset: 2, time: "14:30", endTime: "15:30",
    item: "禅茶及开示", location: "普觉讲堂",
    action: "最后一盏径山茶，法师开示如何将禅修融入日常生活",
    detail: "最后一次禅茶。法师作临别开示——主题通常是\"如何将禅心带回红尘\"：在日常生活中保持每日静坐的习惯（哪怕只有十分钟）、吃饭时好好吃饭、走路时好好走路、与人相处时保持觉知和慈悲。\"搬柴运水，无非妙道\"——禅不在山林，在心里。最后一杯径山茶，饮尽三天的甘苦。",
    isGroup: true, socialProbability: 0.4,
  },
  {
    dayOffset: 2, time: "15:30", endTime: "15:50",
    item: "学员分享", location: "普觉讲堂",
    action: "止语解除，终于可以开口说话，分享这三天的感受和收获",
    detail: "止语正式解除——三天没有说话的学员终于可以开口。这往往是整个禅修中最感性的时刻：有人分享坐禅时突然流泪却不知为何、有人说第一次发现\"安静\"原来这么珍贵、有人笑谈\"腿疼得想跑\"、有人感慨\"原来不说话也能与人产生深刻连接\"。法师做最后的总结点评，鼓励大家\"带着禅心，回到生活\"。",
    isGroup: true, socialProbability: 0.8,
  },
  {
    dayOffset: 2, time: "16:00",
    item: "圆满返程（还俗）", location: "山门",
    action: "换回常服，在山门前合掌道别，背着行囊走下径山",
    detail: "换回自己的常服，将海青整齐叠好归还。在山门前合掌向法师和同修道别。\"圆满\"是佛教用语，意为功德圆满、修行完成。走出山门的那一刻，从\"修行者\"回到\"俗人\"——这便是\"还俗\"。但三天的禅修体验已在心中种下种子：对自己内心的觉察、对简单生活的向往、对\"活在当下\"的体会。背着行囊走下径山古道，奔赴十方。",
    isGroup: false, socialProbability: 0,
  },
];

/**
 * 根据禅修活动的开始时间，计算每个日程的绝对时间戳
 *
 * 时间压缩：
 * 设置环境变量 TIME_COMPRESS=2 后，37个日程项会按每2分钟一个排列，
 * 74分钟跑完全程（而非真实3天）。
 */
export function getAbsoluteSchedule(retreatStartTime: string): Array<ScheduleItem & { absoluteTime: string }> {
  const compressMinutes = parseInt(process.env.TIME_COMPRESS || "0", 10);

  // ---- 开发压缩模式：从 retreatStartTime 起，每 N 分钟一个事件 ----
  if (compressMinutes > 0) {
    const base = new Date(retreatStartTime).getTime();
    return RETREAT_SCHEDULE.map((item, idx) => ({
      ...item,
      absoluteTime: new Date(base + idx * compressMinutes * 60_000).toISOString(),
    }));
  }

  // ---- 正常模式：按真实日程时间 ----
  const startDate = new Date(retreatStartTime);
  // 取 startDate 那天的零点作为 Day 1 基准
  const day1Base = new Date(startDate);
  day1Base.setHours(0, 0, 0, 0);

  return RETREAT_SCHEDULE.map((item) => {
    const [hours, minutes] = item.time.split(":").map(Number);
    const eventDate = new Date(day1Base);
    eventDate.setDate(eventDate.getDate() + item.dayOffset);
    eventDate.setHours(hours, minutes, 0, 0);

    return {
      ...item,
      absoluteTime: eventDate.toISOString(),
    };
  });
}

/**
 * 获取当前时间之前、尚未生成事件的日程项
 */
export function getPendingScheduleItems(
  retreatStartTime: string,
  existingTimestamps: Set<string>,
): Array<ScheduleItem & { absoluteTime: string }> {
  const now = new Date();
  const schedule = getAbsoluteSchedule(retreatStartTime);

  return schedule.filter((item) => {
    const eventTime = new Date(item.absoluteTime);
    return eventTime <= now && !existingTimestamps.has(item.absoluteTime);
  });
}
