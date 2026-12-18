import { CelebrationSettings, OccasionId } from '../types';

export interface OccasionPreset {
  id: OccasionId;
  name: string;
  tagline: string;
  defaultThemeId: string;
  countdownMode: 'since' | 'until';
  heroTitleTemplate: (recipient: string) => string;
  heroSubheading: string;
  introMessage: string;
  heroCtaLabel: string;
  countdownBadge: string;
  countdownHeading: string;
  countdownSubheading: string;
  reasonsHeading: string;
  reasonsSubheading: string;
  letterHeading: string;
  letterGreetingTemplate: (recipient: string) => string;
  letterBodyTemplate: (recipient: string, occasion: string) => string;
  surpriseHeadline: string;
  surpriseBodyTemplate: (recipient: string) => string;
  finalQuote: string;
  finalHeadlineTemplate: (recipient: string, occasion: string) => string;
}

export const OCCASION_PRESETS: OccasionPreset[] = [
  {
    id: 'birthday',
    name: 'Birthday',
    tagline: 'Celebrate another wonderful year of life and joy',
    defaultThemeId: 'birthday-party',
    countdownMode: 'until',
    heroTitleTemplate: (r) => `Happy Birthday, ${r || 'My Favorite Person'}`,
    heroSubheading: 'Wishing you a year filled with laughter, bright mornings, and every dream coming true.',
    introMessage: 'Today is all about celebrating the light, warmth, and joy you bring to everyone around you.',
    heroCtaLabel: 'Open Your Celebration',
    countdownBadge: 'Birthday Countdown',
    countdownHeading: 'Counting Every Moment',
    countdownSubheading: 'Looking forward to celebrating your special day together.',
    reasonsHeading: 'Reasons We Celebrate You',
    reasonsSubheading: 'Just a few of the countless things that make you extraordinary.',
    letterHeading: 'A Birthday Note for You',
    letterGreetingTemplate: (r) => `Dear ${r || 'Birthday Star'},`,
    letterBodyTemplate: (r) =>
      `Happy Birthday, ${r || 'my friend'}! Watching you grow, shine, and bring kindness into every room is such a gift.\n\nThank you for every shared laugh, every late-night conversation, and every memory we have made together. May this new chapter bring you boundless happiness, good health, and unforgettable adventures.`,
    surpriseHeadline: 'Make a Wish & Celebrate!',
    surpriseBodyTemplate: (r) => `Here is to ${r || 'you'} — may this year be your brightest and happiest chapter yet.`,
    finalQuote: '"Count your life by smiles, not tears. Count your age by friends, not years."',
    finalHeadlineTemplate: (r) => `Happy Birthday, ${r || 'Superstar'}`
  },
  {
    id: 'anniversary',
    name: 'Anniversary',
    tagline: 'Honor your journey, milestones, and shared love',
    defaultThemeId: 'romantic-pink',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Anniversary, ${r || 'My Love'}`,
    heroSubheading: 'Celebrating every chapter we have written together and all the adventures still ahead.',
    introMessage: 'From our very first hello to today, every moment beside you has been my favorite story.',
    heroCtaLabel: 'Relive Our Journey',
    countdownBadge: 'Every Second Counts',
    countdownHeading: "Time We've Shared Together",
    countdownSubheading: 'Counting every unforgettable moment since our story began.',
    reasonsHeading: 'Why I Adore You',
    reasonsSubheading: 'Little truths and everyday reasons my heart chooses you.',
    letterHeading: 'My Anniversary Letter',
    letterGreetingTemplate: (r) => `Dearest ${r || 'My Love'},`,
    letterBodyTemplate: () =>
      `From the moment our paths crossed, life has felt warmer, brighter, and fuller. Thank you for being my partner in laughter, my calm in busy storms, and my favorite person to dream with.\n\nHappy Anniversary to us—here is to every milestone behind us and every beautiful tomorrow waiting ahead.`,
    surpriseHeadline: 'Every Day With You Is Magic',
    surpriseBodyTemplate: () => 'Thank you for making every ordinary day feel like a celebration worth remembering.',
    finalQuote: '"In every lifetime, I would still choose you."',
    finalHeadlineTemplate: () => 'Happy Anniversary'
  },
  {
    id: 'valentines-day',
    name: "Valentine's Day",
    tagline: 'A romantic tribute for the one who holds your heart',
    defaultThemeId: 'romantic-pink',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Valentine's Day, ${r || 'My Heart'}`,
    heroSubheading: 'A dedicated keepsake filled with our favorite memories, music, and words from the heart.',
    introMessage: 'Today and every day, I wanted to give you something you can revisit whenever you smile.',
    heroCtaLabel: 'Read Our Story',
    countdownBadge: 'Our Time Together',
    countdownHeading: 'Moments Side by Side',
    countdownSubheading: 'Every second with you is a treasure I hold close.',
    reasonsHeading: 'Reasons I Love You',
    reasonsSubheading: 'Even a thousand pages would only begin to describe what you mean to me.',
    letterHeading: "A Valentine's Letter",
    letterGreetingTemplate: (r) => `My Dearest ${r || 'Valentine'},`,
    letterBodyTemplate: () =>
      `You bring warmth into ordinary mornings and turn simple moments into lifelong memories. Thank you for your kindness, your laughter, and the quiet magic you carry wherever you go.\n\nHappy Valentine's Day—I am endlessly grateful to walk through life with you.`,
    surpriseHeadline: 'You Are My Whole Heart',
    surpriseBodyTemplate: () => 'Thank you for being my favorite person, my safe haven, and my greatest joy.',
    finalQuote: '"Loved you yesterday, love you still, always have, always will."',
    finalHeadlineTemplate: () => "Happy Valentine's Day"
  },
  {
    id: 'girlfriends-day',
    name: "Girlfriend's Day",
    tagline: 'Celebrate the joy, love, and light she brings to your world',
    defaultThemeId: 'romantic-pink',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Girlfriend's Day, ${r || 'My Love'}`,
    heroSubheading: 'To the most wonderful person in my life, this space is a small reflection of how deeply you are cherished.',
    introMessage: 'Every smile, every laugh, and every quiet moment with you means more than words can say.',
    heroCtaLabel: 'Start Our Journey',
    countdownBadge: 'Every Second Counts',
    countdownHeading: "Time We've Been Together",
    countdownSubheading: 'Counting every single breathtaking moment since our story began.',
    reasonsHeading: 'Reasons I Love You',
    reasonsSubheading: "If I had to list every single reason, a million pages still wouldn't be enough.",
    letterHeading: 'My Letter to You',
    letterGreetingTemplate: (r) => `Dearest ${r || 'My Love'},`,
    letterBodyTemplate: () =>
      `From the very moment you entered my life, everything felt brighter, warmer, and endlessly beautiful. You have a quiet magic in your smile that can turn any hard day into a peaceful memory.\n\nThank you for your warmth, your laughter, and for always being my safe haven. I promise to hold your hand, listen to your dreams, and cherish you always.`,
    surpriseHeadline: 'I Love You More Than Words Can Say',
    surpriseBodyTemplate: () => 'You make my world complete, my days brighter, and my heart full of gratitude.',
    finalQuote: '"In every lifetime, I would still choose you."',
    finalHeadlineTemplate: () => "Happy Girlfriend's Day"
  },
  {
    id: 'boyfriends-day',
    name: "Boyfriend's Day",
    tagline: 'Show appreciation for the partner who always has your back',
    defaultThemeId: 'midnight-love',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Boyfriend's Day, ${r || 'My Love'}`,
    heroSubheading: 'For your steadiness, your humor, and every moment you make life feel brighter.',
    introMessage: 'Thank you for being my favorite teammate, my biggest supporter, and my home.',
    heroCtaLabel: 'Explore Our Story',
    countdownBadge: 'Our Journey',
    countdownHeading: "Time We've Shared",
    countdownSubheading: 'Every day with you adds another memory I never want to forget.',
    reasonsHeading: 'Reasons I Appreciate You',
    reasonsSubheading: 'Everything that makes you one of a kind to me.',
    letterHeading: 'A Note Just for You',
    letterGreetingTemplate: (r) => `Hey ${r || 'Handsome'},`,
    letterBodyTemplate: () =>
      `Thank you for showing up with patience, warmth, and a smile that makes everything feel lighter. Life with you is my favorite adventure.\n\nToday is all about celebrating you and everything you bring into my life.`,
    surpriseHeadline: 'So Lucky to Have You!',
    surpriseBodyTemplate: () => 'Thank you for being my favorite adventure and my safest place to land.',
    finalQuote: '"Together is my favorite place to be."',
    finalHeadlineTemplate: () => "Happy Boyfriend's Day"
  },
  {
    id: 'proposal',
    name: 'Proposal',
    tagline: 'An unforgettable keepsake leading up to the biggest question',
    defaultThemeId: 'elegant-rose-gold',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `For Forever With You, ${r || 'My Love'}`,
    heroSubheading: 'Every step we have taken led right here—to our greatest beginning yet.',
    introMessage: 'Look back at where we started, and imagine everything we are about to build together.',
    heroCtaLabel: 'Walk Down Memory Lane',
    countdownBadge: 'Our Story So Far',
    countdownHeading: 'Every Moment Leading Here',
    countdownSubheading: 'From day one to forever.',
    reasonsHeading: 'Why Forever With You',
    reasonsSubheading: 'Every reason I want all of my tomorrows beside you.',
    letterHeading: 'A Promise From My Heart',
    letterGreetingTemplate: (r) => `My Dearest ${r || 'Love'},`,
    letterBodyTemplate: () =>
      `Looking back through our memories, one thing has always been crystal clear: my favorite place in the world is right beside you.\n\nI want to keep choosing you through every season, every laugh, and every dream still waiting for us.`,
    surpriseHeadline: 'Will You Spend Forever With Me?',
    surpriseBodyTemplate: () => 'Every chapter with you is my favorite story—and our best ones are just beginning.',
    finalQuote: '"You are my today and all of my tomorrows."',
    finalHeadlineTemplate: () => 'Here Is to Forever'
  },
  {
    id: 'wedding-anniversary',
    name: 'Wedding Anniversary',
    tagline: 'Celebrate your vows, home, and years of marriage',
    defaultThemeId: 'golden-celebration',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Wedding Anniversary, ${r || 'My Spouse'}`,
    heroSubheading: 'Celebrating our vows, our home, and every year we continue to grow side by side.',
    introMessage: 'Through every season and milestone, loving you has been the greatest privilege of my life.',
    heroCtaLabel: 'Celebrate Our Years',
    countdownBadge: 'Married Life',
    countdownHeading: 'Years Since "I Do"',
    countdownSubheading: 'Every year together grows sweeter and stronger.',
    reasonsHeading: 'What I Treasure About Us',
    reasonsSubheading: 'Moments, traditions, and quiet joys from our life together.',
    letterHeading: 'Our Anniversary Keepsake',
    letterGreetingTemplate: (r) => `My Beloved ${r || 'Partner'},`,
    letterBodyTemplate: () =>
      `On the day we said "I do," I thought I knew how happy life could be—yet every year since has shown me a deeper, richer kind of love.\n\nThank you for your grace, your partnership, and the life we have built hand in hand.`,
    surpriseHeadline: 'Still Falling For You Every Year',
    surpriseBodyTemplate: () => 'Cheers to our marriage, our laughter, and every milestone yet to come.',
    finalQuote: '"Grow old along with me, the best is yet to be."',
    finalHeadlineTemplate: () => 'Happy Wedding Anniversary'
  },
  {
    id: 'friendship-day',
    name: 'Friendship Day',
    tagline: 'Honor your closest friend and the memories that bind you',
    defaultThemeId: 'pastel-aesthetic',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Friendship Day, ${r || 'Bestie'}`,
    heroSubheading: 'To the friend who knows every story, shares every laugh, and stays through every season.',
    introMessage: 'Good friends make good days brighter and hard days easier—thank you for always being there.',
    heroCtaLabel: 'See Our Memories',
    countdownBadge: 'Years of Friendship',
    countdownHeading: 'Time Since We Became Friends',
    countdownSubheading: 'Countless inside jokes, coffee runs, and unforgettable moments.',
    reasonsHeading: 'Why You Are the Best Friend',
    reasonsSubheading: 'A tribute to your loyalty, humor, and kindness.',
    letterHeading: 'A Note of Gratitude',
    letterGreetingTemplate: (r) => `Hey ${r || 'Best Friend'},`,
    letterBodyTemplate: () =>
      `Life feels infinitely better because you are in it. Thank you for every honest talk, every spontaneous plan, and for always cheering me on.\n\nNo matter how busy life gets, I am always grateful to call you my friend.`,
    surpriseHeadline: 'Friends Forever!',
    surpriseBodyTemplate: () => 'Here is to many more adventures, late-night snacks, and unstoppable laughter.',
    finalQuote: '"A true friend is the greatest of all blessings."',
    finalHeadlineTemplate: () => 'Cheers to Our Friendship'
  },
  {
    id: 'mothers-day',
    name: "Mother's Day",
    tagline: 'A heartfelt tribute to Mom’s warmth, strength, and care',
    defaultThemeId: 'floral-garden',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Mother's Day, ${r || 'Mom'}`,
    heroSubheading: 'Thank you for your endless patience, gentle wisdom, and unconditional love every single day.',
    introMessage: 'Everything good in our family blooms from the warmth and care you give so freely.',
    heroCtaLabel: 'View Your Tribute',
    countdownBadge: 'Lifetime of Love',
    countdownHeading: 'Cherished Memories Together',
    countdownSubheading: 'Celebrating decades of care, warmth, and family traditions.',
    reasonsHeading: 'Why We Adore You, Mom',
    reasonsSubheading: 'Every small sacrifice and big embrace has shaped who we are.',
    letterHeading: 'A Letter for Mom',
    letterGreetingTemplate: (r) => `Dearest ${r || 'Mom'},`,
    letterBodyTemplate: () =>
      `Words rarely feel big enough to thank you for everything you have done and continue to do. Your kindness, strength, and quiet sacrifices have been our anchor through every season.\n\nWe hope today brings you as much peace, joy, and appreciation as you give us every day of the year.`,
    surpriseHeadline: 'We Love You So Much, Mom!',
    surpriseBodyTemplate: () => 'Thank you for being the heart of our home and our greatest role model.',
    finalQuote: '"All that I am, or hope to be, I owe to my angel mother."',
    finalHeadlineTemplate: () => "Happy Mother's Day"
  },
  {
    id: 'fathers-day',
    name: "Father's Day",
    tagline: 'Celebrate Dad’s guidance, humor, and unwavering support',
    defaultThemeId: 'vintage-memories',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Happy Father's Day, ${r || 'Dad'}`,
    heroSubheading: 'Thank you for your steady wisdom, quiet strength, and always knowing how to make us smile.',
    introMessage: 'From life lessons to unforgettable family adventures, thank you for always leading with heart.',
    heroCtaLabel: 'See Our Memories',
    countdownBadge: 'Family Legacy',
    countdownHeading: 'Years of Guidance & Memories',
    countdownSubheading: 'Every moment learned beside you stays with us for life.',
    reasonsHeading: 'Why We Look Up to You',
    reasonsSubheading: 'Lessons, stories, and moments we will always carry forward.',
    letterHeading: 'A Letter for Dad',
    letterGreetingTemplate: (r) => `Dear ${r || 'Dad'},`,
    letterBodyTemplate: () =>
      `Thank you for being someone we can always count on—for your advice, your humor, and the quiet ways you show up for the people you love.\n\nWishing you a relaxing, joyful Father's Day filled with everything you enjoy most.`,
    surpriseHeadline: 'Best Dad Ever!',
    surpriseBodyTemplate: () => 'Thank you for being our anchor, our teacher, and our biggest supporter.',
    finalQuote: '"A father’s love is one of life’s quietest and strongest anchors."',
    finalHeadlineTemplate: () => "Happy Father's Day"
  },
  {
    id: 'appreciation-day',
    name: 'Appreciation Day',
    tagline: 'Say thank you in a meaningful, lasting way',
    defaultThemeId: 'minimal-white',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Thank You, ${r || 'Someone Special'}`,
    heroSubheading: 'A dedicated keepsake created simply to honor your kindness, impact, and presence.',
    introMessage: 'The world is brighter and kinder because of the care you put into everything you do.',
    heroCtaLabel: 'Read Your Tribute',
    countdownBadge: 'Moments of Gratitude',
    countdownHeading: 'Celebrating Your Impact',
    countdownSubheading: 'Every shared milestone worth remembering.',
    reasonsHeading: 'Why We Appreciate You',
    reasonsSubheading: 'Specific moments and qualities that never go unnoticed.',
    letterHeading: 'A Note of Appreciation',
    letterGreetingTemplate: (r) => `Dear ${r || 'Friend'},`,
    letterBodyTemplate: () =>
      `Sometimes a quick thank you isn't enough for someone who consistently brings warmth, generosity, and grace into the lives of others.\n\nPlease take a moment to enjoy these memories and know how deeply your presence is valued.`,
    surpriseHeadline: 'You Truly Matter!',
    surpriseBodyTemplate: () => 'Thank you for making such a meaningful difference every single day.',
    finalQuote: '"Gratitude turns what we have into enough, and honors those who make life rich."',
    finalHeadlineTemplate: () => 'With Deep Appreciation'
  },
  {
    id: 'just-because',
    name: 'Just Because',
    tagline: 'No special date needed—celebrate someone purely out of love',
    defaultThemeId: 'lavender-dreams',
    countdownMode: 'since',
    heroTitleTemplate: (r) => `Just Because You Are You, ${r || 'My Favorite'}`,
    heroSubheading: 'You do not need a calendar holiday to deserve a little magic and a reminder of how loved you are.',
    introMessage: 'I put this together simply because you crossed my mind and deserve all the happiness.',
    heroCtaLabel: 'Open Your Surprise',
    countdownBadge: 'Every Ordinary Day',
    countdownHeading: 'Moments Worth Smiling About',
    countdownSubheading: 'Because every day together is reason enough to celebrate.',
    reasonsHeading: 'Things That Make You Wonderful',
    reasonsSubheading: 'Little reminders for whenever you need a smile.',
    letterHeading: 'A Note Out of the Blue',
    letterGreetingTemplate: (r) => `Hey ${r || 'You'},`,
    letterBodyTemplate: () =>
      `There is no special occasion on the calendar today—just a quiet reminder that you are deeply appreciated, endlessly admired, and loved.\n\nWhenever you have a long day, open this page and remember how much light you bring into the world.`,
    surpriseHeadline: 'Sending You a Giant Smile!',
    surpriseBodyTemplate: () => 'Just because you deserve every bit of joy today and always.',
    finalQuote: '"The best surprises are the ones given for no reason at all."',
    finalHeadlineTemplate: () => 'Made Just For You'
  },
  {
    id: 'custom',
    name: 'Custom Occasion',
    tagline: 'Design a celebration for any milestone, graduation, retirement, or personal event',
    defaultThemeId: 'celestial-night',
    countdownMode: 'until',
    heroTitleTemplate: (r) => `Celebrating ${r || 'You'}`,
    heroSubheading: 'A custom digital keepsake crafted to honor a truly special milestone.',
    introMessage: 'Every meaningful moment deserves a place to live on and be revisited.',
    heroCtaLabel: 'Explore the Celebration',
    countdownBadge: 'Special Milestone',
    countdownHeading: 'Time & Memories',
    countdownSubheading: 'Counting the moments that make this milestone unforgettable.',
    reasonsHeading: 'Highlights & Appreciation',
    reasonsSubheading: 'Words and reflections collected especially for this occasion.',
    letterHeading: 'Personal Message',
    letterGreetingTemplate: (r) => `Dear ${r || 'Guest of Honor'},`,
    letterBodyTemplate: () =>
      `Today marks a milestone worth pausing to celebrate. Thank you for the memories, the inspiration, and the moments shared along the way.\n\nWishing you joy, fulfillment, and wonderful chapters ahead.`,
    surpriseHeadline: 'Cheers to This Milestone!',
    surpriseBodyTemplate: () => 'Celebrating everything you have achieved and everything yet to come.',
    finalQuote: '"Here is to moments that become lifelong memories."',
    finalHeadlineTemplate: (r, occ) => `${occ || 'Special Celebration'} — ${r || 'With Love'}`
  }
];

export function applyOccasionPreset(
  current: CelebrationSettings,
  occasionId: OccasionId,
  customOccasionName?: string
): CelebrationSettings {
  const preset = OCCASION_PRESETS.find((p) => p.id === occasionId) || OCCASION_PRESETS[0];
  const occasionLabel =
    occasionId === 'custom' && customOccasionName?.trim()
      ? customOccasionName.trim()
      : preset.name;
  const recipient = current.recipientName || current.partnerName || 'My Favorite Person';

  return {
    ...current,
    occasionId,
    occasionName: occasionLabel,
    countdownMode: preset.countdownMode,
    heroBadgeText: `${occasionLabel} Celebration`,
    heroTitle: preset.heroTitleTemplate(recipient),
    heroSubheading: preset.heroSubheading,
    introMessage: preset.introMessage,
    heroCtaLabel: preset.heroCtaLabel,
    countdownBadge: preset.countdownBadge,
    countdownHeading: preset.countdownHeading,
    countdownSubheading: preset.countdownSubheading,
    reasonsHeading: preset.reasonsHeading,
    reasonsSubheading: preset.reasonsSubheading,
    letterHeading: preset.letterHeading,
    letterGreeting: preset.letterGreetingTemplate(recipient),
    letterBody: preset.letterBodyTemplate(recipient, occasionLabel),
    surpriseButtonText: 'Click For A Special Surprise',
    surpriseBadgeText: occasionLabel,
    surpriseHeadline: preset.surpriseHeadline,
    surpriseBody: preset.surpriseBodyTemplate(recipient),
    finalQuote: preset.finalQuote,
    finalHeadline: preset.finalHeadlineTemplate(recipient, occasionLabel)
  };
}
