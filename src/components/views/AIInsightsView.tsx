"use client";

import type { DeveloperProfile } from "@/types/github";
import { SectionCard } from "@/components/shared/SectionCard";
import { cn, formatNumber } from "@/lib/utils";
import { Cpu, Brain } from "lucide-react";

function deriveInsights(profile: DeveloperProfile) {
  const { user, repos, events, languages, weeklyData, commitStreak, tier } = profile;
  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const collab = events.filter((e) => e.type === "PullRequestEvent" || e.type === "IssuesEvent").length;
  const prRatio = events.length ? collab / events.length : 0;
  const pushRatio = events.filter((e) => e.type === "PushEvent").length / (events.length || 1);
  const avgWeekly = weeklyData.length ? weeklyData.reduce((s, w) => s + w.commits, 0) / weeklyData.length : 0;
  const primaryLang = languages[0]?.name ?? "Unknown";
  const isPolyglot = languages.length >= 5;
  const isInfra = ["Go","Rust","Shell","C","C++"].some((l) => languages.some((la) => la.name === l));
  const isFrontend = ["JavaScript","TypeScript","HTML","CSS","Vue"].some((l) => languages.some((la) => la.name === l));
  const isData = ["Python","R","Julia"].some((l) => languages.some((la) => la.name === l));

  const styles: { icon: string; label: string; description: string; score: number }[] = [];
  if (prRatio > 0.15)   styles.push({ icon:"🤝", label:"Highly Collaborative", description:"You frequently open PRs and engage in code reviews.", score:Math.round(prRatio*200) });
  if (pushRatio > 0.6)  styles.push({ icon:"⚡", label:"Solo Builder", description:"You push code directly — fast, independent, and decisive.", score:Math.round(pushRatio*120) });
  if (commitStreak > 7) styles.push({ icon:"🔥", label:"Streak Machine", description:`${commitStreak}-day streak. Your consistency is legendary.`, score:commitStreak*5 });
  if (isInfra)          styles.push({ icon:"🏗️", label:"Infrastructure Focused", description:"Systems languages — built for performance at scale.", score:85 });
  if (isFrontend && isData) styles.push({ icon:"🌐", label:"Full-Stack Thinker", description:"Frontend finesse meets data science depth.", score:90 });
  if (isPolyglot)       styles.push({ icon:"🧠", label:"Polyglot Developer", description:`${languages.length} languages — a true language agnostic.`, score:languages.length*12 });
  if (totalStars > 1000) styles.push({ icon:"🌟", label:"Open Source Star", description:`${formatNumber(totalStars)} stars — your work resonates.`, score:Math.min(100,Math.round(Math.log10(totalStars)*33)) });
  if (avgWeekly > 20)   styles.push({ icon:"🚀", label:"High-Output Engineer", description:`Averaging ${Math.round(avgWeekly)} commits/week — elite velocity.`, score:Math.min(100,Math.round(avgWeekly*2)) });
  if (styles.length === 0) styles.push({ icon:"💻", label:"Active Developer", description:"Consistently contributing to the open-source ecosystem.", score:60 });

  return { styles, primaryLang, isPolyglot, avgWeekly };
}

const RECOMMENDATIONS = [
  { icon:"📖", title:"Improve Documentation",    desc:"Add README files and inline docs to your top repositories to increase discoverability." },
  { icon:"🧪", title:"Add Test Coverage",         desc:"High-impact repos without CI/CD are a risk. Automate with GitHub Actions." },
  { icon:"🤝", title:"Engage the Community",      desc:"Respond to issues and review PRs regularly to build a contributor base." },
  { icon:"🌍", title:"Cross-Language Projects",   desc:"Combine your strongest language with another to build more complex systems." },
  { icon:"📊", title:"Publish Your Metrics",      desc:"Share your performance metrics via Dev-Visualizer's share feature." },
];

export function AIInsightsView({ profile }: { profile: DeveloperProfile }) {
  const { user, languages, weeklyData } = profile;
  const { styles, primaryLang, isPolyglot, avgWeekly } = deriveInsights(profile);

  const summary = `@${user.login} is a ${isPolyglot ? "polyglot" : primaryLang}-focused engineer with ${languages.length} language${languages.length>1?"s":""} in their stack. Averaging ${Math.round(avgWeekly)} commits/week, their output is ${avgWeekly>20?"elite-tier":avgWeekly>10?"strong":"steady"}. Primary coding style: ${styles[0]?.label ?? "Active Developer"}. Based on public GitHub activity, this developer demonstrates ${styles.slice(0,2).map(s=>s.label).join(" and ")} characteristics.`;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <SectionCard
        title="AI-Powered Developer Analysis"
        subtitle="Simulated intelligence derived from public GitHub activity"
        action={
          <span style={{ display:"flex", alignItems:"center", gap:6, fontSize:10.5, color:"#A78BFA", border:"1px solid rgba(139,92,246,0.2)", background:"rgba(139,92,246,0.06)", borderRadius:999, padding:"4px 10px" }}>
            <Cpu size={10} />AI Engine v2.4
          </span>
        }
      >
        <div style={{ display:"flex", alignItems:"flex-start", gap:12, padding:"16px", borderRadius:12, background:"rgba(59,130,246,0.04)", border:"1px solid rgba(59,130,246,0.12)" }}>
          <Brain size={20} style={{ color:"#3B82F6", flexShrink:0, marginTop:1 }} />
          <p style={{ fontSize:13, color:"#CBD5E1", lineHeight:1.7, letterSpacing:"-0.01em" }}>{summary}</p>
        </div>
      </SectionCard>

      {/* Style Profile */}
      <SectionCard title="Coding Style Profile" subtitle="Derived from behavioral patterns">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {styles.map((style, i) => (
            <div key={i}
              className="p-4 rounded-xl border transition-all animate-fade-up"
              style={{
                background:"rgba(255,255,255,0.015)",
                borderColor:"var(--border-card)",
                animationDelay:`${i*0.05}s`,
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(59,130,246,0.2)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border-card)"; }}
            >
              <div className="flex items-center gap-2.5 mb-2.5">
                <span style={{ fontSize:22 }}>{style.icon}</span>
                <div>
                  <p style={{ fontSize:13, fontWeight:700, color:"var(--text-base)", letterSpacing:"-0.01em" }}>
                    {style.label}
                  </p>
                  {/* Score bars */}
                  <div style={{ display:"flex", alignItems:"center", gap:4, marginTop:3 }}>
                    {Array.from({length:5}).map((_,j) => (
                      <div key={j} style={{
                        width:18, height:3, borderRadius:2,
                        background: j < Math.ceil(style.score/25) ? "#3B82F6" : "rgba(255,255,255,0.06)",
                      }} />
                    ))}
                    <span style={{ fontSize:10, color:"var(--text-muted)", marginLeft:2 }}>{style.score}</span>
                  </div>
                </div>
              </div>
              <p style={{ fontSize:12, color:"var(--text-secondary)", lineHeight:1.6 }}>{style.description}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Tech DNA */}
      <SectionCard title="Tech DNA" subtitle="Your language fingerprint">
        <div className="space-y-4">
          {profile.languages.map((lang) => (
            <div key={lang.name} className="flex items-center gap-3">
              <span style={{ fontSize:12, fontWeight:600, color:"var(--text-primary)", width:80, flexShrink:0 }}>
                {lang.name}
              </span>
              <div style={{ flex:1, height:4, background:"rgba(255,255,255,0.05)", borderRadius:2, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${lang.percentage}%`, background:lang.color, borderRadius:2, transition:"width 0.8s cubic-bezier(0.16,1,0.3,1)", boxShadow:`0 0 8px ${lang.color}55` }} />
              </div>
              <span style={{ fontSize:11, color:"var(--text-secondary)", width:28, textAlign:"right", flexShrink:0 }}>
                {lang.percentage}%
              </span>
              <span style={{ fontSize:10.5, color:"var(--text-muted)", width:52, flexShrink:0 }}>
                {lang.count} repo{lang.count!==1?"s":""}
              </span>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Recommendations */}
      <SectionCard title="Personalized Recommendations" subtitle="Next steps to level up">
        <div className="space-y-3">
          {RECOMMENDATIONS.map((rec, i) => (
            <div key={i}
              className="flex items-start gap-4 p-4 rounded-xl border transition-all"
              style={{ background:"rgba(255,255,255,0.015)", borderColor:"var(--border-card)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.015)"; }}
            >
              <span style={{ fontSize:20, flexShrink:0, lineHeight:1 }}>{rec.icon}</span>
              <div>
                <p style={{ fontSize:13, fontWeight:600, color:"var(--text-base)", letterSpacing:"-0.01em", marginBottom:3 }}>{rec.title}</p>
                <p style={{ fontSize:12, color:"var(--text-secondary)", lineHeight:1.6 }}>{rec.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
