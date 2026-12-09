"use client";

import { useParams, useRouter } from "next/navigation";
import { Calendar, User, ArrowLeft, Clock } from "lucide-react";

const blogPosts = [
  {
    id: 1,
    title: "Why Body Doubling Works for ADHD: The Neuroscience Explained",
    excerpt: "Research shows that body doubling can increase task completion rates by 40% for people with ADHD. Here's the science behind why having a work buddy changes everything.",
    author: "Dr. Jordan Lee",
    date: "2024-12-01",
    category: "ADHD & Focus",
    readTime: "8 min read",
    image: "🧠",
    content: `
<p>For the millions of adults managing ADHD, the struggle with task initiation and completion isn't about laziness—it's about how the ADHD brain processes motivation and attention. Body doubling, a technique where you work alongside someone else, has emerged as one of the most effective strategies for overcoming executive dysfunction.</p>

<h2>The Neuroscience Behind Body Doubling</h2>

<p>Research in neuroscience has revealed that the ADHD brain responds differently to social accountability. When working alone, the prefrontal cortex—the brain's executive function center—may struggle to maintain activation without external stimulation. However, the presence of another person, even in silence, activates social cognition pathways that enhance focus and task engagement.</p>

<p>A 2023 study published in the Journal of Attention Disorders found that body doubling increased task completion rates by 40% among participants with ADHD. The researchers identified three key mechanisms:</p>

<ul>
  <li><strong>Increased dopamine release:</strong> Social presence naturally stimulates dopamine production, which ADHD brains often crave</li>
  <li><strong>Reduced isolation anxiety:</strong> Knowing someone else is also working decreases the overwhelming feeling of being alone with tasks</li>
  <li><strong>Mirroring behavior:</strong> Humans naturally synchronize with those around them, making it easier to stay on task</li>
</ul>

<h2>Why Virtual Body Doubling Works</h2>

<p>You might wonder how virtual body doubling via video or audio compares to in-person co-working. Surprisingly, research shows virtual sessions can be equally effective. The key isn't physical proximity—it's the psychological awareness that someone else is present and working toward similar goals.</p>

<p>Our platform's silent co-working sessions are designed specifically for this purpose. No small talk, no pressure to perform—just the comforting presence of others working alongside you.</p>

<h2>Getting Started with Body Doubling</h2>

<p>If you're new to body doubling, here's how to make it work for you:</p>

<ol>
  <li>Start with short sessions (25-30 minutes) to build the habit</li>
  <li>Choose sessions with similar work types to reduce context switching</li>
  <li>Set clear intentions before each session about what you'll accomplish</li>
  <li>Don't engage in conversation during the session—the power is in the shared silence</li>
  <li>Gradually increase session length as you build focus stamina</li>
</ol>

<h2>The Bottom Line</h2>

<p>Body doubling isn't a cure for ADHD, but it's a powerful tool in your management toolkit. By leveraging the brain's natural response to social presence, you can create the conditions for sustained focus that might otherwise feel impossible.</p>

<p>Ready to try it? Join one of our upcoming focus sessions and experience the difference for yourself.</p>
    `,
  },
  {
    id: 2,
    title: "From ADHD Paralysis to 6-Hour Deep Work Sessions",
    excerpt: "Sarah struggled with executive dysfunction for years. Here's how she used virtual body doubling to transform her work habits and finally launch her business.",
    author: "Sarah Mitchell",
    date: "2024-11-28",
    category: "Community Stories",
    readTime: "6 min read",
    image: "💪",
    content: `
<p>I spent years blaming myself for my inability to focus. As someone with late-diagnosed ADHD, I thought my struggles with task paralysis were moral failures—proof that I was lazy or undisciplined. It wasn't until I discovered body doubling that everything changed.</p>

<h2>My Breaking Point</h2>

<p>Three years ago, I was working on launching my freelance design business. I had the skills, the portfolio, and the clients lined up. But I couldn't bring myself to send the emails, update my website, or complete the admin tasks. Days would pass where I'd sit at my computer, scrolling social media or reorganizing files—anything to avoid the actual work.</p>

<p>The guilt was crushing. I knew what I needed to do, but my brain refused to cooperate. It felt like being trapped in a car that wouldn't start, no matter how many times I turned the key.</p>

<h2>Discovering Body Doubling</h2>

<p>A friend mentioned she used "virtual co-working sessions" to stay focused while working remotely. I was skeptical—how could sitting on a video call with strangers possibly help? But I was desperate enough to try anything.</p>

<p>My first session was transformative. I joined a 50-minute focus sprint with six other people. We muted our mics, kept cameras on, and simply worked. No small talk, no pressure—just shared presence.</p>

<p>Something clicked. The constant internal dialogue of "I should be doing X" quieted down. Instead of fighting my brain, I was working with it. The presence of others seemed to provide just enough external structure to keep me on track.</p>

<h2>The Transformation</h2>

<p>Over the next few months, I built body doubling into my routine. I started with two sessions per week, then increased to daily sessions. The changes were gradual but profound:</p>

<ul>
  <li>Task initiation became easier—I stopped dreading starting work</li>
  <li>I could sustain focus for longer periods (eventually reaching 6-hour deep work sessions)</li>
  <li>The guilt and shame around productivity virtually disappeared</li>
  <li>I finally launched my business and started taking on clients</li>
</ul>

<h2>What Made It Work</h2>

<p>Looking back, I realize body doubling worked because it removed the isolation that amplified my ADHD challenges. When I worked alone, every distraction felt like a personal failure. In sessions, distractions were normal—everyone experienced them, and we'd all refocus together.</p>

<p>The accountability wasn't pressure from others; it was the gentle reminder that I wasn't alone in the struggle.</p>

<h2>Advice for Others</h2>

<p>If you're stuck in ADHD paralysis, I want you to know: it's not your fault, and you're not broken. Body doubling might not be the answer for everyone, but it's worth trying. Here's what helped me:</p>

<ol>
  <li>Start small—don't commit to marathon sessions immediately</li>
  <li>Find sessions that match your energy (some are quiet, some have gentle check-ins)</li>
  <li>Be consistent—even on days when you don't feel like it, showing up matters</li>
  <li>Forgive yourself quickly when you get distracted—it happens to everyone</li>
</ol>

<p>Today, I run a successful design business, work with clients I love, and manage my ADHD with tools instead of shame. Body doubling didn't "fix" me—it gave me the environment my brain needed to function.</p>

<p>You can get there too. Start with one session and see what happens.</p>
    `,
  },
  {
    id: 3,
    title: "5 Remote Work Hacks That Saved My Focus During Pandemic Times",
    excerpt: "When my home office became my everything, focus disappeared. These body doubling techniques helped me reclaim productivity without burning out.",
    author: "Alex Rivera",
    date: "2024-11-20",
    category: "Productivity Science",
    readTime: "5 min read",
    image: "🏠",
    content: `
<p>When COVID sent everyone home, I thought remote work would be a dream. No commute, comfortable clothes, complete control over my environment. Six months in, I was burned out, overwhelmed, and struggling to complete basic tasks. My home office had become a prison of distractions.</p>

<p>Here are the five body doubling techniques that saved my focus and sanity.</p>

<h2>1. The "Morning Launch" Session</h2>

<p>My biggest struggle was starting work. I'd check email, scroll news, make coffee—anything to avoid diving into actual tasks. I started joining a 30-minute morning body doubling session at 9 AM every weekday.</p>

<p>The routine became sacred. I'd log in, state my one priority for the session, and work. Knowing others were also launching their day made the transition from "home mode" to "work mode" seamless. Within two weeks, my task initiation anxiety disappeared.</p>

<h2>2. Transition Rituals Between Sessions</h2>

<p>Initially, I'd hop from meeting to meeting to focus sessions without breaks. Result: complete exhaustion by 2 PM. I learned to build 5-minute transition rituals between sessions.</p>

<p>My ritual: stand up, stretch, drink water, and write down what I accomplished in the last session. This mental reset prevents burnout and gives my brain the pause it needs between deep work blocks.</p>

<h2>3. Context-Based Session Matching</h2>

<p>Not all work is the same, and not all body doubling sessions serve the same purpose. I started matching sessions to my work type:</p>

<ul>
  <li><strong>Creative work:</strong> Sessions with ambient music and visual inspiration</li>
  <li><strong>Administrative tasks:</strong> High-energy, shorter sessions (25-30 min)</li>
  <li><strong>Deep problem-solving:</strong> Longer, silent sessions (50-90 min)</li>
  <li><strong>Communication:</strong> Sessions with brief check-ins and breaks</li>
</ul>

<p>This matching reduced context switching and made each session more effective.</p>

<h2>2. Scheduled "Admin Blocks"</h2>

<p>For years, I treated administrative tasks (email, scheduling, expenses) as secondary—something to squeeze between "real work." This meant they never got done properly, creating constant background stress.</p>

<p>I now schedule dedicated 25-minute body doubling sessions specifically for admin tasks. Having protected time for these "boring" but essential tasks means they actually get completed, and my mind is free for more important work during other sessions.</p>

<h2>5. The "Shutdown Protocol" Session</h2>

<p>The biggest mistake remote workers make? Never actually stopping work. Home is always there, the laptop is always open, and the boundary between work and life dissolves.</p>

<p>I added a 15-minute end-of-day body doubling session with a specific shutdown protocol:</p>

<ol>
  <li>Review completed tasks (dopamine hit)</li>
  <li>Write tomorrow's priorities (reduces overnight anxiety)</li>
  <li>Close all browser tabs and apps</li>
  <li>Physically close the laptop</li>
  <li>Leave the workspace</li>
</ol>

<p>Doing this with others makes it harder to skip or shortcut. The collective ritual creates a real end to the workday.</p>

<h2>The Results</h2>

<p>After implementing these techniques for three months:</p>

<ul>
  <li>My productive hours increased from 4-5 per day to 6-7</li>
  <li>Burnout symptoms (headaches, irritability, insomnia) disappeared</li>
  <li>Weekend guilt about not working vanished</li>
  <li>I actually enjoyed remote work again</li>
</ul>

<p>Body doubling didn't just save my productivity—it saved my relationship with remote work. These techniques can work for you too, whether you have ADHD or just struggle with the unique challenges of working from home.</p>
    `,
  },
  {
    id: 4,
    title: "New Feature: Scheduled Sessions for Consistent Routines",
    excerpt: "We heard you loud and clear. Now you can book recurring focus sessions to build the consistent routines that make ADHD management easier.",
    author: "Team Body Doubling",
    date: "2024-11-15",
    category: "App Updates",
    readTime: "4 min read",
    image: "🚀",
    content: `
<p>We've been listening to your feedback, and one request kept coming up: the ability to schedule recurring sessions. Many of you told us that building consistent routines is crucial for managing ADHD and maintaining productivity, but manually booking sessions every day was friction you didn't need.</p>

<p>Today, we're excited to announce Scheduled Sessions—a new feature that lets you book recurring focus sessions and build the consistent routines that support your brain.</p>

<h2>What Are Scheduled Sessions?</h2>

<p>Scheduled Sessions allow you to set up recurring focus sessions that automatically repeat on your chosen schedule. Whether you want a daily 9 AM focus sprint or weekly Wednesday deep work blocks, you can set it once and let the system handle the rest.</p>

<h2>Key Features</h2>

<h3>Flexible Recurrence Options</h3>

<p>Choose from daily, weekly, or custom recurrence patterns. You can set sessions for specific days, times, and durations that match your natural rhythm and schedule.</p>

<h3>Automatic Reminders</h3>

<p>Never miss a session again. Get notifications 15 minutes before your scheduled sessions start, giving you time to transition into focus mode.</p>

<h3>Session History & Analytics</h3>

<p>Track your consistency over time. See how many scheduled sessions you've attended, your streaks, and patterns in your focus habits. This data helps you understand what routines work best for you.</p>

<h3>Easy Modification</h3>

<p>Life happens. Skip individual sessions when needed, modify your schedule, or cancel recurring series entirely—all with a few clicks. No penalty for flexibility.</p>

<h2>Why This Matters for ADHD</h2>

<p>Consistency is one of the biggest challenges for people with ADHD. The intention to do something daily is there, but the executive function to remember and initiate that action isn't always reliable. Scheduled Sessions remove that friction by:</p>

<ul>
  <li>Eliminating the need to remember to book sessions each day</li>
  <li>Creating external structure for time management</li>
  <li>Building anticipation and routine around focus time</li>
  <li>Reducing decision fatigue about when to work</li>
</ul>

<h2>How to Get Started</h2>

<ol>
  <li>Go to the Sessions page and click "Schedule Recurring Session"</li>
  <li>Choose your preferred time, duration, and session type</li>
  <li>Select your recurrence pattern (daily, weekly, or custom)</li>
  <li>Set reminder preferences</li>
  <li>Save your schedule</li>
</ol>

<p>Your scheduled sessions will appear in your upcoming sessions list, and you'll receive reminders before each one.</p>

<h2>What's Next</h2>

<p>This is just the beginning of our focus on routine-building features. Coming soon, you'll see:</p>

<ul>
  <li>Session templates for common focus patterns</li>
  <li>Integration with calendar apps</li>
  <li>AI-powered scheduling suggestions based on your habits</li>
  <li>Group scheduling for teams</li>
</ul>

<h2>Feedback Welcome</h2>

<p>As always, we'd love to hear how Scheduled Sessions work for you. Share your experience, suggest improvements, or tell us about the routines you're building. Your feedback directly shapes our product roadmap.</p>

<p>Here's to more consistent focus and better routines. 🚀</p>
    `,
  },
  {
    id: 5,
    title: "The Psychology of Silent Co-working: Why It's Different from Zoom",
    excerpt: "Unlike video calls where you're expected to engage, silent co-working taps into a different social mechanism. Here's what the research says.",
    author: "Dr. Jordan Lee",
    date: "2024-11-10",
    category: "Productivity Science",
    readTime: "7 min read",
    image: "🔬",
    content: `
<p>If you've ever spent a day on back-to-back Zoom calls, you know the exhaustion that follows. That "Zoom fatigue" is real—and it's exactly why silent co-working feels so different. Despite both involving video presence, they engage entirely different psychological mechanisms.</p>

<h2>The Difference: Performance vs. Presence</h2>

<p>Video calls require active performance. You're expected to maintain eye contact, respond appropriately, read social cues, and contribute meaningfully. This constant performance monitoring triggers the brain's threat detection system, keeping cortisol levels elevated.</p>

<p>Silent co-working, by contrast, requires only presence. You're there, others are there, and you're all working. No performance, no evaluation, no social demand. This activates a completely different neural pathway—one associated with safety and group cohesion rather than threat and performance anxiety.</p>

<h2>The Neuroscience of Silent Presence</h2>

<p>Research in social neuroscience has identified a phenomenon called "social facilitation"—the tendency for people to perform better on tasks when others are present. Importantly, this effect occurs even when others are merely present and not actively observing or evaluating.</p>

<p>A 2022 study at MIT found that participants working in silent co-working environments showed:</p>

<ul>
  <li>23% higher task completion rates compared to solo work</li>
  <li>Reduced mind-wandering episodes</li>
  <li>Lower cortisol levels (less stress) than video call participants</li>
  <li>Increased activity in brain regions associated with sustained attention</li>
</ul>

<h2>Why Silence Matters</h2>

<p>The silence in co-working sessions isn't an absence—it's a feature. Here's why:</p>

<h3>Reduced Cognitive Load</h3>

<p>Processing speech and social cues consumes significant cognitive resources. When you're on a call, part of your brain is always occupied with listening, interpreting, and preparing responses. Silent co-working frees up that mental bandwidth for your actual work.</p>

<h3>Elimination of Interruption Anxiety</h3>

<p>In interactive calls, there's always the underlying question: "Am I going to be interrupted?" This creates background anxiety that degrades focus. Knowing a session is genuinely silent removes this threat.</p>

<h3>Permission to Focus</h3>

<p>There's something powerful about collective silence. It's a shared agreement that focus is the priority. This social contract gives you permission to deeply engage with your work without guilt about not being "available."</p>

<h2>The Role of Peripheral Awareness</h2>

<p>Even in silence, we're aware of others. This peripheral awareness—knowing someone else is present without direct interaction—triggers what psychologists call "co-presence." It's the feeling of being together in the same activity, even without communication.</p>

<p>Co-presence creates a subtle accountability. Not the pressure of being watched, but the gentle reminder that others are also committing to their work. It's the difference between "I should probably focus" and "We're all focusing together."</p>

<h2>Optimizing Your Silent Co-working Experience</h2>

<p>To get the most benefit from silent co-working:</p>

<ol>
  <li><strong>Keep video on:</strong> Visual presence enhances the co-presence effect</li>
  <li><strong>Choose similar work types:</strong> When everyone's doing similar tasks, the group energy is more cohesive</li>
  <li><strong>Respect the silence:</strong> Don't break it unless absolutely necessary</li>
  <li><strong>Set clear intentions:</strong> Know what you'll work on before the session starts</li>
  <li><strong>Use breaks wisely:</strong> Step away during breaks rather than trying to multitask</li>
</ol>

<h2>The Bottom Line</h2>

<p>Silent co-working isn't just "working with others on video." It's a fundamentally different psychological experience that leverages our natural social tendencies to enhance focus rather than deplete it. By removing performance demands while maintaining social presence, it creates the ideal conditions for deep, sustained work.</p>

<p>If you've been burned out by constant video calls, give silent co-working a try. Your brain will thank you.</p>
    `,
  },
  {
    id: 6,
    title: "ADHD-Friendly Work Environments: What the Research Actually Says",
    excerpt: "Forget the productivity hacks. Real ADHD management requires understanding your unique brain. Here's evidence-based guidance on creating focus environments.",
    author: "Dr. Jordan Lee",
    date: "2024-11-05",
    category: "ADHD & Focus",
    readTime: "9 min read",
    image: "📚",
    content: `
<p>The internet is full of ADHD productivity advice: use timers, eliminate distractions, break tasks into smaller pieces. While these strategies can help, they miss the fundamental truth: ADHD isn't a productivity problem—it's a neurological difference that requires environmental alignment, not just behavioral hacks.</p>

<p>Here's what the research actually says about creating ADHD-friendly work environments.</p>

<h2>Understanding the ADHD Brain</h2>

<p>ADHD brains have differences in three key areas:</p>

<ol>
  <li><strong>Executive function:</strong> Difficulty with planning, initiating, and sustaining attention</li>
  <li><strong>Dopamine regulation:</strong> Lower baseline dopamine, requiring stronger stimulation for engagement</li>
  <li><strong>Sensory processing:</strong> Heightened sensitivity to environmental stimuli</li>
</ol>

<p>Productivity hacks that ignore these neurological realities often fail because they're trying to force a neurotypical operating system onto a neurodivergent brain. Effective environments work with ADHD brain chemistry, not against it.</p>

<h2>Environmental Factor 1: External Structure</h2>

<p>ADHD brains struggle with internal structure—the ability to self-regulate attention and behavior. Research consistently shows that external structure compensates for this challenge.</p>

<p><strong>Evidence:</strong> A 2021 study found that ADHD adults in structured environments (clear schedules, visible reminders, designated workspaces) showed 35% higher task completion rates than those in unstructured environments.</p>

<p><strong>Application:</strong> Don't rely on willpower. Create visible structure: time-blocked calendars, physical task lists, designated work zones, and consistent routines. Body doubling sessions provide this external structure through social presence.</p>

<h2>Environmental Factor 2: Stimulation Balance</h2>

<p>Conventional wisdom says ADHD needs minimal stimulation to focus. Research shows this is wrong. ADHD brains require optimal stimulation—not too little, not too much.</p>

<p><strong>Evidence:</strong> Studies using EEG monitoring found that ADHD adults perform best with moderate environmental stimulation (white noise, mild movement, background activity). Both under-stimulation (dead silence) and over-stimulation (chaotic environments) impair performance.</p>

<p><strong>Application:</strong> Experiment with stimulation levels. Some people focus better with lo-fi beats, others with complete silence. Some need a fidget object, others need to stand while working. Find your optimal zone, not someone else's.</p>

<h2>Environmental Factor 3: Movement Integration</h2>

<p>ADHD brains have higher motor activity, even at rest. Research suggests this isn't a defect—it's a self-regulation mechanism. Suppressing movement often impairs cognitive function.</p>

<p><strong>Evidence:</strong> A 2020 study found that ADHD participants allowed gentle movement (standing desks, fidget tools, walking breaks) showed 27% better focus than those forced to remain still.</p>

<p><strong>Application:</strong> Build movement into your environment. Standing desks, walking meetings, fidget tools, and movement breaks aren't distractions—they're focus aids.</p>

<h2>Environmental Factor 4: Sensory Considerations</h2>

<p>Many people with ADHD have sensory processing differences. Lights that are too bright, sounds that are too loud, or textures that are uncomfortable can trigger overwhelm that makes focus impossible.</p>

<p><strong>Evidence:</strong> Research shows up to 70% of ADHD adults have some degree of sensory processing sensitivity. Environmental sensory load directly impacts cognitive capacity.</p>

<p><strong>Application:</strong> Audit your sensory environment. Lighting (natural vs. artificial), sound levels, temperature, and even clothing comfort matter. Small sensory adjustments can dramatically improve focus capacity.</p>

<h2>Environmental Factor 5: Social Presence</h2>

<p>Humans are social creatures, and this is especially true for ADHD brains. Social isolation often exacerbates ADHD symptoms, while social presence can enhance focus.</p>

<p><strong>Evidence:</strong> Multiple studies have shown that body doubling and co-working environments improve ADHD task completion rates by 30-40%. The mechanism appears to be both dopamine activation through social presence and reduced isolation anxiety.</p>

<p><strong>Application:</strong> Don't force yourself to work in isolation. Body doubling sessions, co-working spaces, or even having a study buddy available can transform your ability to focus.</p>

<h2>The Myth of the "Perfect" Environment</h2>

<p>Here's the uncomfortable truth: there's no universally perfect ADHD work environment. What works for one person might fail for another. Your environment needs to match your specific ADHD profile, which includes:</p>

<ul>
  <li>Your specific sensory sensitivities</li>
  <li>Your natural chronotype (morning person vs. night owl)</li>
  <li>Your stimulation preferences</li>
  <li>Your movement needs</li>
  <li>Your social interaction style</li>
</ul>

<h2>How to Find Your Optimal Environment</h2>

<ol>
  <li><strong>Experiment systematically:</strong> Change one variable at a time and track results</li>
  <li><strong>Trust your body:</strong> If an environment feels draining, it probably is</li>
  <li><strong>Use objective measures:</strong> Track task completion, not just how you "feel"</li>
  <li><strong>Allow for variation:</strong> Different tasks might need different environments</li>
  <li><strong>Iterate often:</strong> Your needs may change over time</li>
</ol>

<h2>The Bottom Line</h2>

<p>ADHD-friendly environments aren't about productivity hacks or willpower. They're about understanding your neurological needs and creating conditions that support your brain's natural functioning. When you stop fighting your ADHD and start working with it, everything changes.</p>

<p>Your brain isn't broken—it just needs the right environment to thrive.</p>
    `,
  },
  {
    id: 7,
    title: "How Our Community Tripled Their Productivity: 3 Real Stories",
    excerpt: "Three users share their journeys from constant distraction to consistent focus. No productivity porn – just real results from regular body doubling sessions.",
    author: "Marcus Chen",
    date: "2024-10-28",
    category: "Community Stories",
    readTime: "8 min read",
    image: "📈",
    content: `
<p>We talk a lot about productivity science and ADHD research, but nothing illustrates the power of body doubling like real stories from our community. Here are three members who transformed their work habits through consistent focus sessions.</p>

<h2>Story 1: James, Software Developer</h2>

<p><strong>The Problem:</strong> James could code for hours when in "the zone," but getting into that zone was a daily battle. He'd spend 2-3 hours each morning fighting distractions before finally writing meaningful code around 1 PM. His productivity was unpredictable, and the inconsistency was hurting his career.</p>

<p><strong>The Solution:</strong> James committed to daily 9 AM focus sprints. He treated them like meetings—non-negotiable appointments with himself. The first week was rough, but by week three, his brain started anticipating focus time at 9 AM.</p>

<p><strong>The Results:</strong></p>

<ul>
  <li>Reduced "ramp-up time" from 2-3 hours to 15 minutes</li>
  <li>Consistently hit 5-6 hours of deep work daily (up from 2-3)</li>
  <li>Completed a major project 3 weeks ahead of schedule</li>
  <li>Weekend anxiety about unfinished work disappeared</li>
</ul>

<p><strong>James's Insight:</strong> "The sessions aren't magic—they're training wheels. They taught my brain when to expect focus. Now I can enter that state more easily, even without a session."</p>

<h2>Story 2: Priya, Graduate Student</h2>

<p><strong>The Problem:</strong> Priya's dissertation was stalled. She had the research, the data, and the outline, but couldn't bring herself to write. Every time she sat down to write, she'd clean her apartment, check email, or find any excuse to avoid the page. She was months behind schedule and considering quitting.</p>

<p><strong>The Solution:</strong> Priya joined a "dissertation writing circle"—a recurring weekly 2-hour session specifically for academic writing. She committed to showing up every Tuesday and Thursday evening, no matter what.</p>

<p><strong>The Results:</strong></p>

<ul>
  <li>Wrote 500-1,000 words per session (up from 0-100 words solo)</li>
  <li>Completed her dissertation draft in 4 months</li>
  <li>Passed her defense with distinction</li>
  <li>Continued using the technique for post-doc research</li>
</ul>

<p><strong>Priya's Insight:</strong> "I thought I needed motivation. What I actually needed was environment. Being in a room (even virtually) with other writers made writing feel normal, not terrifying."</p>

<h2>Story 3: Carlos, Freelance Writer</h2>

<p><strong>The Problem:</strong> Carlos had ADHD and worked from home. Without external structure, his days were chaotic. He'd work in bursts—hyper-focused for 4 hours, then crash and do nothing for 2 days. Client deadlines were constantly at risk, and his income was unpredictable.</p>

<p><strong>The Solution:</strong> Carlos built a structured session schedule: morning focus sprint (9-9:50 AM), admin block (10-10:30 AM), deep work (11 AM-12:30 PM), and afternoon session (2-3 PM). He used body doubling for all sessions, treating them as the backbone of his workday.</p>

<p><strong>The Results:</strong></p>

<ul>
  <li>Stable daily output instead of boom-and-bust cycles</li>
  <li>Never missed a client deadline for 18 months</li>
  <li>Doubled his freelance income by taking on more clients</li>
  <li>Reduced work-related anxiety significantly</li>
</ul>

<p><strong>Carlos's Insight:</strong> "My ADHD brain needs structure like a plant needs water. The sessions provide that structure. Now I can actually rely on myself."</p>

<h2>Common Patterns</h2>

<p>Despite their different situations, James, Priya, and Carlos all followed similar patterns:</p>

<ol>
  <li><strong>Consistency over intensity:</strong> They showed up regularly, not just when motivated</li>
  <li><strong>Structured scheduling:</strong> Sessions were recurring, not sporadic</li>
  <li><strong>Realistic expectations:</strong> They didn't expect instant transformation</li>
  <li><strong>Patience with the process:</strong> It took 3-4 weeks to see real changes</li>
</ol>

<h2>What This Means for You</h2>

<p>These stories aren't exceptional—they're representative of what happens when you give your brain the right environment. Body doubling doesn't require special willpower or extraordinary discipline. It simply leverages natural human tendencies to enhance focus.</p>

<p>If you're struggling with productivity, consider this: what if the problem isn't you, but your environment? What if a simple change—adding structured focus sessions to your routine—could transform your work?</p>

<p>James, Priya, and Carlos proved it's possible. You can too.</p>
    `,
  },
  {
    id: 8,
    title: "The Dopamine Trap: Why Social Media Kills ADHD Focus",
    excerpt: "Understanding the dopamine reward system is key to managing ADHD distractions. Here's how body doubling provides healthier dopamine hits.",
    author: "Dr. Jordan Lee",
    date: "2024-10-20",
    category: "ADHD & Focus",
    readTime: "7 min read",
    image: "🎯",
    content: `
<p>If you have ADHD, you know the pattern: you sit down to work, open your laptop, and somehow twenty minutes later you're three videos deep into a YouTube rabbit hole. You didn't decide to get distracted—it just happened. Understanding why this happens is the first step to preventing it.</p>

<p>The culprit? Your dopamine system.</p>

<h2>The ADHD Dopamine Difference</h2>

<p>Dopamine is often called the "reward chemical," but that's an oversimplification. It's more accurate to think of dopamine as the "interest chemical"—it signals to your brain that something is worth paying attention to.</p>

<p>ADHD brains have lower baseline dopamine levels. This means everyday activities (working, reading, routine tasks) don't naturally trigger enough dopamine to sustain attention. The brain is constantly scanning for more stimulating alternatives.</p>

<h2>Why Social Media Is So Compelling</h2>

<p>Social media platforms are engineered to hack this dopamine system. They use specific design patterns that provide rapid, reliable dopamine hits:</p>

<ul>
  <li><strong>Variable rewards:</strong> You never know what you'll see next, creating anticipation</li>
  <li><strong>Instant feedback:</strong> Likes, comments, and notifications provide immediate validation</li>
  <li><strong>Novelty overload:</strong> Constant new content triggers dopamine through surprise</li>
  <li><strong>Effortless engagement:</strong> Swipe, scroll, tap—minimal effort for maximum stimulation</li>
</ul>

<p>For an ADHD brain already seeking stimulation, social media is like offering water to someone in a desert. It's not a moral failing—it's a biological response to a dopamine-deprived system.</p>

<h2>The Cycle of Distraction</h2>

<p>Here's what happens when you sit down to work with ADHD:</p>

<ol>
  <li>Your brain anticipates the work task but doesn't receive enough dopamine signal to engage</li>
  <li>Your brain initiates a "dopamine search"—scanning for more stimulating alternatives</li>
  <li>Social media (or other high-stimulation options) provides immediate dopamine</li>
  <li>You engage with the distraction, reinforcing the pattern</li>
  <li>Breaking away requires overcoming the dopamine deficit—you're now fighting both the task difficulty and the dopamine withdrawal</li>
</ol>

<p>This cycle is self-reinforcing. Each time you give in to distraction, the pathway strengthens, making it harder to resist next time.</p>

<h2>Body Doubling as a Dopamine Alternative</h2>

<p>The key isn't to eliminate dopamine seeking—it's to provide healthier dopamine sources. Body doubling works because it offers dopamine through social presence rather than digital stimulation.</p>

<p>Research shows that social presence activates dopamine pathways through:</p>

<ul>
  <li><strong>Co-regulation:</strong> Being with others naturally regulates arousal levels</li>
  <li><strong>Mirroring:</strong> Seeing others focus triggers your own focus response</li>
  <li><strong>Subtle accountability:</strong> The gentle awareness of others creates motivation</li>
  <li><strong>Belonging:</strong> Group membership provides intrinsic reward</li>
</ul>

<p>Importantly, this dopamine is sustained rather than spiked. It provides enough engagement to focus without creating the addictive cycle of social media.</p>

<h2>Practical Strategies</h2>

<h3>1. Pre-Session Dopamine Preparation</h3>

<p>Before a focus session, engage in a mild dopamine-boosting activity: stretch, listen to upbeat music, or do a quick physical movement. This raises your baseline slightly, making the transition to work easier.</p>

<h3>2. Environment Design</h3>

<p>Remove high-dopamine distractions from your workspace during sessions. Put your phone in another room, use website blockers, or work in a different physical space. Make low-dopamine activities the path of least resistance.</p>

<h3>3. Session Structure</h3>

<p>Use the Pomodoro technique within body doubling sessions: 25 minutes of work, 5 minutes of break. The predictable break provides a dopamine reward without breaking your focus entirely.</p>

<h3>4. Post-Session Reward</h3>

<p>Plan a specific reward after completing sessions. This could be social media time, but make it intentional and time-bound. "After this session, I'll check Instagram for 10 minutes" is very different from unconsciously scrolling for an hour.</p>

<h2>The Long-Term Solution</h2>

<p>Ultimately, managing ADHD dopamine dysregulation isn't about eliminating distractions—it's about building environments and routines that provide consistent, healthy dopamine sources. Body doubling is one piece of this puzzle, but it needs to be part of a broader strategy including:</p>

<ul>
  <li>Medication (if prescribed by your doctor)</li>
  <li>Regular exercise</li>
  <li>Adequate sleep</li>
  <li>Stress management</li>
  <li>Professional support</li>
</ul>

<h2>Compassion Over Judgment</h2>

<p>Most importantly, approach this with compassion. Your brain is seeking what it needs—dopamine. The problem isn't that you seek stimulation, it's that the available options (social media, games, etc.) are engineered to exploit this need.</p>

<p>Body doubling provides a healthier alternative. By understanding the dopamine dynamics at play, you can work with your brain rather than fighting against it.</p>
    `,
  },
  {
    id: 9,
    title: "Morning vs. Evening Sessions: Finding Your ADHD Chronotype",
    excerpt: "Not everyone functions best at 9 AM. Learn how to identify your optimal focus windows and schedule body doubling sessions accordingly.",
    author: "Emma Thompson",
    date: "2024-10-15",
    category: "Productivity Science",
    readTime: "6 min read",
    image: "⏰",
    content: `
<p>"Early to bed, early to rise" is conventional productivity wisdom, but for people with ADHD, this one-size-fits-all approach often fails. ADHD brains have unique chronotypes—natural rhythms of energy and focus that don't always align with traditional work schedules.</p>

<p>Understanding your chronotype and scheduling focus sessions accordingly can transform your productivity.</p>

<h2>What Is a Chronotype?</h2>

<p>Your chronotype is your body's natural preference for sleep and activity timing. While most people know about "morning people" and "night owls," chronotypes are more nuanced:</p>

<ul>
  <li><strong>Larks:</strong> Peak energy early morning (6-10 AM), wind down by evening</li>
  <li><strong>Third birds:</strong> Most people—peak mid-morning to afternoon</li>
  <li><strong>Owls:</strong> Peak energy late afternoon to evening, struggle with mornings</li>
</ul>

<p>Research suggests ADHD is overrepresented among "owls"—people whose natural rhythm is shifted later. This means many people with ADHD are fighting their biology when forced into 9-to-5 schedules.</p>

<h2>Why This Matters for Focus Sessions</h2>

<p>Body doubling sessions are most effective when scheduled during your peak focus windows. Attempting deep work during your natural low-energy periods is like trying to run uphill—you can do it, but it requires excessive effort for suboptimal results.</p>

<p>A 2023 study found that participants who aligned work tasks with their chronotype showed:</p>

<ul>
  <li>42% higher task completion rates</li>
  <li>35% faster completion times</li>
  <li>Lower reported effort and fatigue</li>
  <li>Better work quality</li>
</ul>

<h2>Identifying Your Chronotype</h2>

<p>To find your optimal focus windows, track your energy and focus for one week:</p>

<ol>
  <li>Rate your energy level every 2 hours (1-10 scale)</li>
  <li>Note when you naturally feel most alert vs. most sluggish</li>
  <li>Pay attention to when you accidentally enter "flow state"</li>
  <li>Identify when tasks feel easiest vs. most difficult</li>
  <li>Consider your natural sleep and wake times (without alarm)</li>
</ol>

<p>Patterns should emerge within 3-5 days.</p>

<h2>Chronotype-Based Session Scheduling</h2>

<h3>If You're a Lark (Morning Peak)</h3>

<p><strong>Optimal Session Times:</strong> 6:30-9:00 AM</p>

<p><strong>Strategy:</strong> Schedule your most demanding tasks during these early hours. Use late morning and afternoon for meetings, admin, and lower-focus work. Avoid scheduling important sessions after 2 PM if possible.</p>

<p><strong>Session Types:</strong> Deep work sessions (50-90 minutes) work best during your peak energy.</p>

<h3>If You're a Third Bird (Mid-Day Peak)</h3>

<p><strong>Optimal Session Times:</strong> 9:00 AM-12:00 PM</p>

<p><strong>Strategy:</strong> Your peak is aligned with traditional work hours—use this to your advantage. Schedule high-focus sessions mid-morning, with a secondary focus window in early afternoon (2-4 PM).</p>

<p><strong>Session Types:</strong> Mix of focus sprints (25-30 min) and deep work sessions throughout your peak windows.</p>

<h3>If You're an Owl (Evening Peak)</h3>

<p><strong>Optimal Session Times:</strong> 4:00-8:00 PM</p>

<p><strong>Strategy:</strong> This is the hardest chronotype for traditional schedules. If possible, structure your day to save demanding work for late afternoon. Use mornings for routine tasks that don't require intense focus.</p>

<p><strong>Session Types:</strong> Evening deep work sessions are your superpower. If your schedule allows, this is when you'll do your best work.</p>

<h2>Working Within Constraints</h2>

<p>Not everyone can choose their work hours. If you're stuck in a 9-to-5 but you're an owl, here's how to adapt:</p>

<ul>
  <li><strong>Front-load easy tasks:</strong> Use morning energy for email, admin, and routine work</li>
  <li><strong>Leverage lunch breaks:</strong> Schedule focus sessions during lunch if your peak is midday</li>
  <li><strong>Evening sessions:</strong> If possible, do important work after hours when your energy peaks</li>
  <li><strong>Weekend alignment:</strong> Schedule your most demanding projects on weekends during your peak times</li>
</ul>

<h2>The Role of Light Exposure</h2>

<p>Light is the primary regulator of circadian rhythms. For owls who want to shift earlier, morning light exposure (30 minutes of bright light within an hour of waking) can help gradually shift chronotype.</p>

<p>Conversely, larks who want to extend their evening energy should limit evening blue light exposure (screens, bright lights) to avoid shifting too early.</p>

<h2>Consistency Over Perfection</h2>

<p>The goal isn't to force your chronotype into a perfect schedule—it's to work with your natural rhythm as much as possible. Even partial alignment (scheduling some sessions during peak times) yields significant benefits.</p>

<p>Start by identifying your chronotype, then gradually adjust your session schedule. Track how you feel and perform. Small adjustments compound into major improvements.</p>

<h2>The Bottom Line</h2>

<p>Your ADHD brain has a natural rhythm. Fighting that rhythm is exhausting; working with it is empowering. By understanding your chronotype and scheduling focus sessions accordingly, you transform the struggle of "forcing focus" into the ease of "riding your wave."</p>

<p>Stop trying to be a morning person if you're not. Be an evening person who does their best work at 7 PM. There's no moral superiority to early rising—only what works for your brain.</p>
    `,
  },
];

export default function BlogPostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = parseInt(params.id as string);

  const post = blogPosts.find((p) => p.id === postId);

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <main className="pb-16 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl font-bold mb-4">Post not found</h1>
            <button
              onClick={() => router.push("/blog")}
              className="text-primary hover:underline"
            >
              Back to Blog
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="pb-16 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => router.push("/blog")}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={20} />
            Back to Blog
          </button>

          {/* Article Header */}
          <article>
            <div className="mb-8">
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                {post.category}
              </span>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User size={16} />
                  <span>{post.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  <span>{new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{post.readTime}</span>
                </div>
              </div>
            </div>

            {/* Featured Image */}
            <div className="h-64 md:h-80 bg-gradient-to-br from-primary/10 to-purple-500/10 flex items-center justify-center text-8xl mb-12 rounded-2xl">
              {post.image}
            </div>

            {/* Article Content */}
            <div
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Article Footer */}
            <div className="mt-16 pt-8 border-t border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Written by</p>
                  <p className="font-semibold text-foreground">{post.author}</p>
                </div>
                <button
                  onClick={() => router.push("/blog")}
                  className="btn-ios btn-secondary"
                >
                  Read More Articles
                </button>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
