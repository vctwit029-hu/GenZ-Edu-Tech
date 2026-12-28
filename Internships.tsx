import { useMemo, useState } from 'react';
import { ArrowRight, Search, X, Clock3, IndianRupee, GraduationCap, BriefcaseBusiness, HeartPulse, Crown, BookOpen, MessageCircle, CheckCircle2 } from 'lucide-react';
import './Internships.css';

type Group = 'IT Internships' | 'Non-IT Internships' | 'Medical & Healthcare';
type Course = { name: string; group: Group; duration: '1 Month' | '2 Months' | '3 Months' | '6 Months'; level: 'Beginner' | 'Intermediate' | 'Advanced'; summary: string };
const feeByDuration = { '1 Month': 1999, '2 Months': 1999, '3 Months': 1999, '6 Months': 1999 };
const itNames = [
'Frontend Web Development','Backend Development','Full Stack Development','Python Programming','Java Programming','Mobile Application Development','Artificial Intelligence','Machine Learning','Data Science','Data Analytics','Generative AI & Prompt Engineering','Cybersecurity','Ethical Hacking (Controlled Lab Training)','AWS Cloud Computing','DevOps Engineering','Computer Networking','Linux Administration','Database Management','UI/UX Design','Software Testing & Quality Assurance','API Testing','Internet of Things (IoT)','Embedded Systems','Blockchain Development','Game Development'
];
const nonItNames = [
'Digital Marketing','Search Engine Optimization (SEO)','Social Media Marketing','Content Writing','Graphic Design','Video Editing','Motion Graphics & Animation','Photography & Videography','Business Development','Business Analytics','Human Resource Management','Talent Acquisition & Recruitment','Finance & Accounting','Financial Analysis','Sales & Marketing','Lead Generation','Entrepreneurship & Business Management','Project Management','International Business','Supply Chain Management','Logistics Management','Event Management','Hospitality & Hotel Management','Fashion & Textile Management','Interior Design'
];
const medicalNames = [
'Hospital Administration','Healthcare Management','Medical Coding Fundamentals','Medical Billing & Healthcare Documentation','Clinical Research Fundamentals','Pharmacovigilance Awareness','Medical Laboratory Science Fundamentals','Biotechnology','Bioinformatics','Public Health Management','Healthcare Data Analytics','Pharmaceutical Marketing','Pharmaceutical Business Operations','Nutrition & Wellness Education','Medical Records Management'
];
const durationFor = (name: string): Course['duration'] => {
 const advanced = /Full Stack|Artificial Intelligence|Machine Learning|Data Science|Cybersecurity|Ethical Hacking|AWS|DevOps|Blockchain|Embedded|Game Development|Clinical Research|Medical Laboratory|Biotechnology|Bioinformatics|Healthcare Data Analytics|Supply Chain|Interior Design|Motion Graphics/.test(name);
 const project = /Frontend|Backend|Mobile Application|UI\/UX|Software Testing|API Testing|Internet of Things|Photography|Videography|Business Analytics|Financial Analysis|Project Management|Event Management|Fashion|Video Editing|Graphic Design|Database|Linux|Computer Networking|Hospitality/.test(name);
 const skill = /Programming|Digital Marketing|Search Engine|Social Media|Human Resource|Talent Acquisition|Finance|Accounting|Sales|Lead Generation|Entrepreneurship|International Business|Logistics|Pharmaceutical|Medical Coding|Medical Billing|Public Health|Nutrition|Hospital Administration|Healthcare Management|Pharmacovigilance|Medical Records/.test(name);
 return advanced ? '6 Months' : project ? '3 Months' : skill ? '2 Months' : '1 Month';
};
const makeCourses = (names: string[], group: Group): Course[] => names.map((name) => ({
 name, group, duration: durationFor(name),
 level: /Full Stack|Artificial Intelligence|Machine Learning|Data Science|Cybersecurity|Ethical Hacking|AWS|DevOps|Blockchain|Embedded|Clinical Research|Medical Laboratory|Bioinformatics/.test(name) ? 'Advanced' : /Frontend|Backend|Mobile|Analytics|UI\/UX|Photography|Video|Finance|Project|Supply Chain|Biotechnology/.test(name) ? 'Intermediate' : 'Beginner',
 summary: group === 'Medical & Healthcare'
 ? 'Educational and non-clinical skill development. Some topics may require hospital, laboratory or institutional supervision; no patient-care privileges are included.'
 : group === 'IT Internships'
 ? 'Build technical foundations through guided learning, practical exercises and a course-aligned project.'
 : 'Develop practical workplace skills through guided learning, assignments and applied activities.'
}));
const courses = [...makeCourses(itNames, 'IT Internships'), ...makeCourses(nonItNames, 'Non-IT Internships'), ...makeCourses(medicalNames, 'Medical & Healthcare')];
const golden = [
 { name: 'Career Development Programme', duration: '1 Month', fee: 1999, modules: ['Resume and CV Development','LinkedIn Profile Optimisation','Professional Communication','Business Communication','Aptitude Preparation','Time Management','Workplace Etiquette','Personal Branding','Professional Email Writing','Confidence Building'], outcome: 'Develop professional readiness and job-search skills.' },
 { name: 'Placement Guidance Programme', duration: '2 Months', fee: 1999, modules: ['Placement Preparation','Technical Interview Preparation','HR Interview Preparation','Mock Interviews','Group Discussion Practice','Quantitative Aptitude','Logical Reasoning','Verbal Ability','Company Research','Job Application Strategy','Interview Feedback','Resume Shortlisting Preparation'], outcome: 'Receive structured placement preparation and job-search guidance. Employment is not guaranteed.' },
 { name: 'Freelancing & Entrepreneurship Programme', duration: '2 Months', fee: 1999, modules: ['Introduction to Freelancing','Finding Freelance Opportunities','Portfolio Development','Personal Branding','Client Communication','Proposal Writing','Pricing and Negotiation','Project Management','Client Acquisition','Freelancing Platforms','Payment and Invoicing Basics','Business Development'], outcome: 'Learn to develop independent freelance services and build a professional portfolio. Clients or income are not guaranteed.' }
];
const money = (value: number) => '₹' + value.toLocaleString('en-IN');
const wa = (message: string) => 'https://wa.me/916369216076?text=' + encodeURIComponent(message);

export default function Internships() {
 const [category, setCategory] = useState('All');
 const [query, setQuery] = useState('');
 const [duration, setDuration] = useState('All');
 const [level, setLevel] = useState('All');
 const [sort, setSort] = useState('featured');
 const [selected, setSelected] = useState<Course | null>(null);
 const filtered = useMemo(() => {
  let list = courses.filter(c => (category === 'All' || c.group === category) && (duration === 'All' || c.duration === duration) && (level === 'All' || c.level === level) && c.name.toLowerCase().includes(query.toLowerCase()));
  if (sort === 'price-low') list = [...list].sort((a,b) => feeByDuration[a.duration] - feeByDuration[b.duration]);
  if (sort === 'price-high') list = [...list].sort((a,b) => feeByDuration[b.duration] - feeByDuration[a.duration]);
  if (sort === 'name') list = [...list].sort((a,b) => a.name.localeCompare(b.name));
  return list;
 }, [category, query, duration, level, sort]);
 const groups = [
  { name: 'IT Internships', count: 25, desc: 'Technology, software, data, cloud and emerging-tech skills.', icon: <GraduationCap /> },
  { name: 'Non-IT Internships', count: 25, desc: 'Business, creative, management and professional skills.', icon: <BriefcaseBusiness /> },
  { name: 'Medical & Healthcare', count: 15, desc: 'Educational, administrative, research and non-clinical pathways.', icon: <HeartPulse /> }
 ];
 return <section className="internship-platform" id="internships">
  <div className="internship-hero">
   <div className="internship-wrap">
    <span className="internship-kicker">GENZ EDU TECH · LEARN · BUILD · GROW</span>
    <h2>Turn your ambition into <em>career-ready skills.</em></h2>
    <p>Explore structured internship training across technology, business, creative industries and non-clinical healthcare education.</p>
    <div className="internship-hero-actions"><a href="#internship-catalogue" className="internship-btn gold">Explore 65 Internships <ArrowRight size={17}/></a><a href="#golden-career-series" className="internship-btn outline">Discover Golden Series</a></div>
    <div className="internship-metrics">
     <div><strong>{courses.filter(c=>c.group==='IT Internships').length}</strong><span>IT internships</span></div>
     <div><strong>{courses.filter(c=>c.group==='Non-IT Internships').length}</strong><span>Non-IT internships</span></div>
     <div><strong>{courses.filter(c=>c.group==='Medical & Healthcare').length}</strong><span>Medical & healthcare</span></div>
     <div><strong>{golden.length}</strong><span>Golden programmes</span></div>
     <div><strong>{courses.length + golden.length}</strong><span>Total programmes</span></div>
    </div>
   </div>
  </div>
  <div className="internship-wrap internship-content">
   <div className="internship-section-heading"><span>CHOOSE YOUR DIRECTION</span><h3>Explore internship categories</h3><p>Find a learning path that matches your interests and next career step.</p></div>
   <div className="internship-category-grid">
    {groups.map(g=><button key={g.name} className="internship-category" onClick={()=>{setCategory(g.name);document.getElementById('internship-catalogue')?.scrollIntoView({behavior:'smooth'});}}>
     <span className="internship-category-icon">{g.icon}</span><small>{g.count} PROGRAMMES</small><strong>{g.name}</strong><p>{g.desc}</p><span className="internship-category-link">Explore courses <ArrowRight size={15}/></span>
    </button>)}
   </div>
   <div className="internship-catalogue" id="internship-catalogue">
    <div className="internship-section-heading"><span>THE INTERNSHIP CATALOGUE</span><h3>65 paths to practical experience</h3><p>Search, filter and compare programme durations. Every programme has the same flat fee.</p></div>
    <div className="internship-controls">
     <label className="internship-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by course name..." /></label>
     <select value={category} onChange={e=>setCategory(e.target.value)}><option value="All">All categories</option>{groups.map(g=><option key={g.name}>{g.name}</option>)}</select>
     <select value={duration} onChange={e=>setDuration(e.target.value)}><option value="All">Any duration</option>{Object.keys(feeByDuration).map(d=><option key={d}>{d}</option>)}</select>
     <select value={level} onChange={e=>setLevel(e.target.value)}><option value="All">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
     <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Recommended order</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select>
    </div>
    <div className="internship-result-line"><strong>{filtered.length} programmes</strong><span>Flat fee: ₹1,999 per programme</span></div>
    <div className="internship-course-grid">
     {filtered.map((course,i)=><article className="internship-course-card" key={course.name}>
      <div className="internship-course-card-top"><span>{course.group==='IT Internships'?'TECHNOLOGY':course.group==='Non-IT Internships'?'BUSINESS & CREATIVE':'HEALTHCARE EDUCATION'}</span><small>#{String(i+1).padStart(2,'0')}</small></div>
      <h4>{course.name}</h4><p>{course.summary}</p>
      <div className="internship-course-meta"><span><Clock3 size={15}/>{course.duration}</span><span>{course.level}</span></div>
      <div className="internship-course-price"><div><small>Course fee</small><strong>{money(feeByDuration[course.duration])}</strong></div><button onClick={()=>setSelected(course)}>View details <ArrowRight size={15}/></button></div>
      <a className="internship-apply-link" href={wa('Hello GenZ Edu Tech, I would like to apply for '+course.name+' ('+course.duration+'). Please share eligibility, syllabus, available mode and application steps.')} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Enquire / Apply</a>
     </article>)}
    </div>
    {filtered.length===0&&<div className="internship-empty">No courses match those filters. Try a different search.</div>}
    <p className="internship-pricing-note">Flat pricing: every internship and every Golden Career Programme costs ₹1,999, regardless of duration. Total payable amount and any applicable taxes will be disclosed before enrolment.</p>
   </div>
   <div className="golden-series" id="golden-career-series">
    <div className="golden-heading"><span><Crown size={17}/> THE GOLDEN CAREER SERIES</span><h3>Three programmes. One stronger next step.</h3><p>Focused career development, placement preparation and independent-work skills in a distinctive premium learning series.</p></div>
    <div className="golden-grid">
     {golden.map((g,i)=><article className="golden-card" key={g.name}><div className="golden-number">GOLDEN COURSE 0{i+1}</div><h4>{g.name}</h4><div className="golden-meta"><span><Clock3 size={15}/>{g.duration}</span><strong>{money(g.fee)}</strong></div><h5>Programme modules</h5><ul>{g.modules.map(m=><li key={m}><CheckCircle2 size={15}/>{m}</li>)}</ul><p className="golden-outcome">{g.outcome}</p><a href={wa('Hello GenZ Edu Tech, I am interested in the '+g.name+' ('+g.duration+', '+money(g.fee)+'). Please share enrolment details.')} target="_blank" rel="noreferrer">Apply for this programme <ArrowRight size={16}/></a></article>)}
    </div>
   </div>
   <div className="healthcare-disclaimer"><HeartPulse size={21}/><p><strong>Healthcare programme scope:</strong> Medical and healthcare programmes are for educational, administrative, research and non-clinical skill development. They do not qualify participants as medical practitioners and do not provide clinical placement or patient-care privileges. Hospital, laboratory or institutional supervision may be required for relevant learning activities. No accreditation or government approval is claimed.</p></div>
   <div className="internship-policy"><BookOpen size={20}/><div><strong>Before you enrol</strong><p>Course content, project depth, eligibility, tools, certificate criteria, learning mode and batch availability will be confirmed for the selected programme. Certificates are subject to attendance, completion and evaluation criteria. No employment, placement, clients or freelance income is guaranteed. Optional paid services, if any, will be identified separately before purchase.</p></div></div>
  </div>
  {selected&&<div className="internship-modal-backdrop" role="presentation" onClick={()=>setSelected(null)}><div className="internship-detail-modal" role="dialog" aria-modal="true" aria-labelledby="internship-detail-title" onClick={e=>e.stopPropagation()}><button className="internship-modal-close" onClick={()=>setSelected(null)} aria-label="Close details"><X/></button><span className="internship-kicker">INTERNSHIP PROGRAMME</span><h3 id="internship-detail-title">{selected.name}</h3><p>{selected.summary}</p><div className="internship-detail-facts"><span><Clock3/>{selected.duration}</span><span><GraduationCap/>{selected.level}</span><strong>{money(feeByDuration[selected.duration])}</strong></div><h4>3-month internship structure</h4><div className="internship-detail-timeline"><div><strong>Month 1 — Training</strong><p>Learn the fundamentals, tools and skills relevant to your selected domain through guided sessions and practical exercises.</p></div><div><strong>Month 2 — Projects</strong><p>Apply what you have learned by completing practical, domain-related projects with guidance and feedback.</p></div><div><strong>Month 3 — Placement Guidance</strong><p>Receive placement guidance, including resume preparation, interview preparation, job-search direction and career support.</p></div></div><p>Placement guidance is included in the internship. It supports your preparation and job search; employment or placement is not guaranteed. Eligibility, detailed syllabus, tools, project scope, certificate criteria and available learning modes are confirmed with the programme coordinator before enrolment.</p><a className="internship-btn gold" href={wa('Hello GenZ Edu Tech, please send the detailed syllabus and application information for '+selected.name+'.')} target="_blank" rel="noreferrer">Request syllabus & apply <ArrowRight size={16}/></a></div></div>}
 </section>;
}
