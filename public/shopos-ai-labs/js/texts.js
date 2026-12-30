// The inner pages: words from "ShopOS Website Content Master V4" (30 December 2026), cut to about half as the user asked: keep them short. case.js draws them. slug: the address (#capabilities). lines: the heading, one entry per line. parts: heading, text, and if needed a small name above (tag), a list, a button.
// Left out on purpose, because the document says they are not ready: the three proposed experiments, the four proposed articles, case studies, team profiles, enquiry forms and privacy text. See NOTES.md.
const EMAIL = 'hi@shopos.ai';
export const mail = (subject, ask = []) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${ask.length ? `&body=${encodeURIComponent(ask.map((a) => `${a}\n\n`).join('\n'))}` : ''}`;
// There is no form to send yet, so an enquiry opens an email with the document's questions already in it.
const brandMail = mail('Brand enquiry', ['Name:', 'Brand:', 'Website:', 'What are you trying to achieve?', 'Which capabilities interest you? (optional)']);
const agencyMail = mail('Agency collaboration', ['Name:', 'Agency:', 'Website:', 'What would you like to explore?']), founderMail = mail('Founder conversation');

export const disciplines = [
  { tag: 'Understand', h: 'Find the interesting bit.', p: 'Consumer research, category intelligence, positioning and brand strategy.' },
  { tag: 'Imagine', h: 'Give people something to remember.', p: 'Creative strategy, brand identity, campaigns and social storytelling.' },
  { tag: 'Make', h: 'Make the good idea happen.', p: 'Films, photography, design, social content and commerce assets.' },
  { tag: 'Grow', h: 'Make the numbers tell a better story.', p: 'Performance marketing, media, creative testing and optimisation.' },
  { tag: 'Convert', h: 'Don’t lose them at the interesting part.', p: 'Websites, digital commerce and conversion optimisation.' },
];

export const texts = [
  { slug: 'capabilities', title: 'Capabilities', lines: ['More than the sum', 'of your agencies.'],
    lead: ['Good marketing comes from disciplines that understand each other. Our specialist teams connect the dots.'],
    parts: disciplines,
    end: { h: 'One brief or several. One specialist or a connected team.', p: 'Let’s find the right combination for your business.', go: [['Tell us what you need', '#for-brands']] } },

  { slug: 'brand-memory', title: 'Brand Memory™', lines: ['Intelligence that never', 'starts from zero.'],
    lead: ['Years of research. Thousands of creative decisions. Campaigns that worked, and some that didn’t.', 'Where does all of that go when the next brief arrives?'],
    go: [['Explore the brief that gets smarter', 'brief']],
    parts: [
      { h: 'Meet Brand Memory™.', p: 'Our approach to persistent brand intelligence. Not just what a brand looks like, but what it knows and why it makes decisions.' },
      { h: 'What it is designed to remember', list: [['Identity and positioning', 'What makes you, you.'], ['Consumer and category intelligence', 'What you know about the people and world around you.'], ['Creative history', 'What you’ve tried and why.'], ['Performance evidence', 'What happened when the work met the market.'], ['Institutional knowledge', 'Decisions, feedback and context that should outlive a meeting.']] },
      { h: 'Not another folder called FINAL_final_v7.', p: 'A brand book defines the brand. An asset library stores the work. Brand Memory™ is designed to connect them.' },
      { h: 'Intelligence with boundaries.', p: 'Knowledge should only be used within agreed permissions, confidentiality and contractual boundaries.' },
      { id: 'brief', big: true, h: 'The brief that gets smarter.', p: 'An illustration of the idea, with a fictional running-shoe brand.' },
      { tag: 'The brief', h: 'Launch a new running shoe.', p: 'It could start with a blank document. Or with what the brand already knows.' },
      { tag: 'The context', h: 'Bring the good stuff back.', p: 'Approved research, positioning and past learnings give the team a better starting point.' },
      { tag: 'The work', h: 'Make something worth testing.', p: 'Teams explore ideas instead of rediscovering context. Human judgement stays central.' },
      { tag: 'The learning', h: 'Next time starts here.', p: 'Approved findings can inform the next brief. Not perfect recall. Useful continuity.' },
    ],
    end: { h: 'The next idea knows more.', go: [['Talk to us about Brand Memory™', '#for-brands']] } },

  { slug: 'our-companies', title: 'Companies', lines: ['A new generation of', 'marketing companies.'],
    lead: ['They keep their own identities, leadership and ambition. We bring technology, AI expertise and shared intelligence.'],
    parts: [
      { tag: 'Creative & content', h: 'Ideas worth making.', p: 'Brand thinking, campaigns, design and content.', go: [['Visit Herd Unherd', '#companies-herdunherd']] },
      { tag: 'Performance marketing', h: 'Growth with a creative streak.', p: 'Media, creative intelligence and experimentation, tied to commercial outcomes.', go: [['Visit Crafeed', '#companies-crafeed']] },
      { tag: 'Commerce & CRO', h: 'Make the journey count.', p: 'Better experiences between discovery and purchase.', go: [['Visit Katalog', '#companies-ktlg']] },
      { tag: 'Consumer intelligence', h: 'More ways to hear people.', p: 'AI voice technology for listening to, speaking with and understanding consumers.', go: [['Explore 4Lunches', '#companies-4lunches']] },
    ],
    end: { h: 'The acceleration effect.', p: 'The lab makes the studios better. The studios make the lab smarter.', go: [['Work across the ecosystem', '#for-brands']] } },

  { slug: 'content-factory', title: 'Content Factory', lines: ['Things we’re', 'playing with.'], film: true,
    lead: ['A place for ideas that don’t quite fit a brief, and questions too interesting to leave alone.', 'Some become useful. Some send us in a different direction. Either way, we learn something.'],
    go: [['Visit Content Factory', 'https://content-factory-liard.vercel.app/']], parts: [],
    end: { h: 'Have a strange idea?', go: [['Tell us', mail('A strange idea')]] } },

  { slug: 'about', title: 'About', lines: ['We love marketing.', 'We can’t stop inventing things.'],
    lead: ['We bring together people who understand brands, people who make extraordinary things and people who make technology useful.'],
    parts: [
      { h: 'Why we exist.', p: 'To accelerate the business of marketing. The fundamentals remain. The possibilities are expanding fast, and we want to put them to work.' },
      { h: 'A slightly different kind of company.', p: 'We acquire and accelerate independent marketing businesses, develop AI capabilities, and build Brand Memory™ to help knowledge compound.', more: 'The lab makes the studios better. The studios make the lab smarter.', go: [['Meet our companies', '#our-companies']] },
      { h: 'Curiosity, with a job to do.', list: [['Discover', 'Explore models and tools against real marketing challenges.'], ['Develop', 'Build proprietary capabilities when something useful is missing.'], ['Integrate', 'Connect technology, workflows and brand context.'], ['Deploy', 'Put capabilities to work with specialist teams.'], ['Evaluate', 'Learn from outcomes and improve the next version.']],
        more: 'The point is not to build another foundation model. It’s to make marketing more capable.', go: [['See our experiments', '#content-factory']] },
    ],
    end: { h: 'Serious about the work. Curious about everything else.', p: 'We like experiments that teach us something, technology that earns its place and people who ask better questions.', go: [['Work with us', '#lets-talk'], ['Build a company with us', '#build-with-us']] } },

  { slug: 'for-brands', title: 'For brands', lines: ['Your marketing', 'could be doing more.'],
    lead: ['More with what you already know, the ideas you believe in and the resources you invest.', 'So your brand doesn’t have to live five different lives across five different partners.'],
    parts: [
      { h: 'Bring us the whole problem. Or just the interesting part.', p: 'A campaign, a content engine, a growth partner, a commerce experience. Start wherever you need us.' },
      { h: 'What makes the difference?', p: 'Specialists who know their craft. Technology that expands it. Brand Memory™, designed to retain useful context.' },
    ],
    end: { h: 'Tell us what you’re working on.', go: [['Send enquiry', brandMail]] } },

  { slug: 'for-agencies', title: 'For agencies', lines: ['What if your agency had', 'an AI lab behind it?'],
    lead: ['You’ve got the client relationships, the ideas and the people who make them happen. What if you had more ways to make those ideas real?', 'We want to work with agencies exploring new possibilities, without losing what makes them distinctive.'],
    parts: [
      { h: 'Let’s make something interesting.', p: 'Try new formats. Bring specialists into a client brief. We’ll shape it around the problem, not a package.' },
      { h: 'Your agency. Your identity.', p: 'Collaboration doesn’t have to mean acquisition. We’re open to partnerships with independent agencies too.' },
    ],
    end: { h: 'Explore a collaboration.', go: [['Send enquiry', agencyMail]] } },

  { slug: 'build-with-us', title: 'Build with us', lines: ['Good businesses deserve', 'bigger possibilities.'],
    lead: ['If you’ve built a marketing business and see what AI could make possible for it, we’d like to talk.', 'You keep your leadership, identity and accountability. We help expand what you can do.'],
    parts: [],
    end: { h: 'Centralise intelligence. Decentralise enterprise.', p: 'You bring the business, the people and the ambition. We bring an AI lab dedicated to marketing.', go: [['Start a founder conversation', founderMail]] } },

  { slug: 'lets-talk', title: 'Let’s talk', lines: ['Interesting brief? Strange question?', 'Ambitious business?'],
    lead: ['We’d like to hear about it.'],
    links: [['Brand enquiry', brandMail], ['Agency collaboration', agencyMail], ['Founder conversation', founderMail], ['Careers', mail('Careers')], ['Send us a note', mail('A note')]], parts: [] },
].map((t) => ({ ...t, at: '#' + t.slug }));
export const foot = ['An AI lab dedicated to marketing.', 'Built to accelerate the business of marketing.'];
