"""
Generates the synthetic demo resumes shipped in public/samples/.

All people, companies, links and numbers below are fictional and exist only
to demonstrate the parser. Run with:  python3 scripts/generate_samples.py
Requires: pip install reportlab
"""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas

OUT = Path(__file__).resolve().parent.parent / "public" / "samples"
OUT.mkdir(parents=True, exist_ok=True)

INK = HexColor("#1c1e21")
MUTED = HexColor("#5d6c7b")
ACCENT = HexColor("#0064e0")
W, H = A4


class Writer:
    """Tiny flowing-text helper on top of a reportlab canvas."""

    def __init__(self, c: canvas.Canvas, x: float, width: float, y: float):
        self.c, self.x, self.width, self.y = c, x, width, y

    def gap(self, h: float):
        self.y -= h

    def text(self, s, font="Helvetica", size=10, color=INK, indent=0, leading=None, link=None):
        leading = leading or size * 1.35
        self.c.setFont(font, size)
        self.c.setFillColor(color)
        for line in simpleSplit(s, font, size, self.width - indent):
            self.c.drawString(self.x + indent, self.y, line)
            if link:
                lw = self.c.stringWidth(line, font, size)
                self.c.linkURL(link, (self.x + indent, self.y - 2, self.x + indent + lw, self.y + size), relative=0)
            self.y -= leading

    def row(self, left, right, font="Helvetica-Bold", size=10.5, rfont="Helvetica", color=INK):
        self.c.setFont(font, size)
        self.c.setFillColor(color)
        self.c.drawString(self.x, self.y, left)
        self.c.setFont(rfont, size - 1)
        self.c.setFillColor(MUTED)
        self.c.drawRightString(self.x + self.width, self.y, right)
        self.y -= size * 1.4

    def bullet(self, s, size=9.6):
        self.c.setFont("Helvetica", size)
        self.c.setFillColor(INK)
        self.c.drawString(self.x + 4, self.y, "•")
        self.text(s, size=size, indent=14)

    def heading(self, s, rule=True):
        self.gap(6)
        self.c.setFont("Helvetica-Bold", 11.5)
        self.c.setFillColor(ACCENT)
        self.c.drawString(self.x, self.y, s.upper())
        if rule:
            self.c.setStrokeColor(HexColor("#ced0d4"))
            self.c.setLineWidth(0.6)
            self.c.line(self.x, self.y - 4, self.x + self.width, self.y - 4)
        self.y -= 18


def single_column():
    path = OUT / "aarav-mehta-resume.pdf"
    c = canvas.Canvas(str(path), pagesize=A4)
    c.setTitle("Aarav Mehta - Resume (synthetic sample)")
    w = Writer(c, 46, W - 92, H - 56)

    w.text("Aarav Mehta", font="Helvetica-Bold", size=24, leading=28)
    w.text("Full Stack Developer", size=12, color=MUTED, leading=18)
    # contact line with real hyperlinks behind display text
    c.setFont("Helvetica", 9.5)
    c.setFillColor(INK)
    parts = [
        ("aarav.mehta@example.com", "mailto:aarav.mehta@example.com"),
        ("+91 98765 43210", None),
        ("Jaipur, Rajasthan", None),
        ("LinkedIn", "https://www.linkedin.com/in/aarav-mehta-demo"),
        ("GitHub", "https://github.com/aarav-mehta-demo"),
        ("aaravmehta.dev", "https://aaravmehta.dev"),
    ]
    x = w.x
    for i, (label, url) in enumerate(parts):
        if i:
            c.drawString(x, w.y, "  |  ")
            x += c.stringWidth("  |  ", "Helvetica", 9.5)
        c.drawString(x, w.y, label)
        lw = c.stringWidth(label, "Helvetica", 9.5)
        if url:
            c.linkURL(url, (x, w.y - 2, x + lw, w.y + 10), relative=0)
        x += lw
    w.gap(16)

    w.heading("Summary")
    w.text(
        "Full stack developer and final-year computer science student who enjoys turning messy problems into "
        "fast, accessible products. Shipped production features used by 20,000+ students, and comfortable across "
        "React, Node.js, Python and cloud infrastructure.",
        size=9.8,
    )

    w.heading("Experience")
    w.row("Software Engineering Intern  |  Finlytics Labs", "May 2025 – Jul 2025")
    w.text("Bengaluru, India (Remote)", size=9, color=MUTED)
    w.bullet("Built a real-time expense insights service in Node.js and Redis that cut dashboard load time by 43%.")
    w.bullet("Designed REST and webhook APIs consumed by three internal teams; wrote 120+ integration tests with Jest.")
    w.bullet("Migrated legacy reports to a React + TypeScript component library, reducing UI bugs reported by QA by 30%.")
    w.gap(4)
    w.row("Frontend Developer Intern  |  Campusly", "Jan 2025 – Apr 2025")
    w.text("Jaipur, India", size=9, color=MUTED)
    w.bullet("Led the rebuild of the student onboarding flow in Next.js, improving completion rate from 61% to 84%.")
    w.bullet("Introduced Lighthouse CI and accessibility audits, raising the average accessibility score to 98.")

    w.heading("Projects")
    w.row("DevPulse – Engineering Analytics Dashboard", "Next.js, TypeScript, PostgreSQL, Prisma", size=10.2)
    w.bullet("Aggregates GitHub activity into team-level velocity, review-time and deployment metrics with live charts.")
    w.bullet("Implemented OAuth login, background sync workers and role-based dashboards for 40+ beta users.")
    w.text("github.com/aarav-mehta-demo/devpulse", size=9, color=ACCENT, link="https://github.com/aarav-mehta-demo/devpulse")
    w.gap(3)
    w.row("CareerBridge – Campus Placement Platform", "React, Node.js, Express, MongoDB", size=10.2)
    w.bullet("Matches students with recruiter openings using skill tags; used by 1,200 students across two placement seasons.")
    w.bullet("Built resume screening filters and interview scheduling with automated email reminders.")
    w.gap(3)
    w.row("Pathfinder Visualizer", "TypeScript, Canvas API", size=10.2)
    w.bullet("Interactive visualizer for A*, Dijkstra and BFS with maze generation; 300+ stars on GitHub.")

    w.heading("Education")
    w.row("Indian Institute of Information Technology, Kota", "Aug 2022 – May 2026")
    w.text("B.Tech in Computer Science and Engineering  |  CGPA: 8.7/10", size=9.6)
    w.gap(3)
    w.row("Delhi Public School, Jaipur", "2022")
    w.text("Senior Secondary (Class XII), CBSE  |  Percentage: 94.2%", size=9.6)

    w.heading("Technical Skills")
    w.text("Languages: TypeScript, JavaScript, Python, Java, SQL, C++", size=9.6)
    w.text("Frameworks: React, Next.js, Node.js, Express, FastAPI, Tailwind CSS", size=9.6)
    w.text("Databases & Cloud: PostgreSQL, MongoDB, Redis, AWS (EC2, S3, Lambda), Docker", size=9.6)
    w.text("Tools: Git, GitHub Actions, Jest, Playwright, Figma, Linux", size=9.6)

    w.heading("Certifications")
    w.bullet("AWS Certified Cloud Practitioner – Amazon Web Services (2025)")
    w.bullet("Google Data Analytics Professional Certificate – Coursera (2024)")

    w.heading("Achievements")
    w.bullet("Winner, Smart Campus Hackathon 2024 – first place among 180 teams.")
    w.bullet("Solved 650+ problems on LeetCode; peak contest rating 1,940 (Knight).")

    w.heading("Positions of Responsibility")
    w.bullet("Technical Lead, Coding Club – organised 12 workshops for 400+ first-year students.")
    c.save()
    return path


def two_column():
    path = OUT / "priya-nair-resume.pdf"
    c = canvas.Canvas(str(path), pagesize=A4)
    c.setTitle("Priya Nair - Resume (synthetic sample)")
    side_w = 170
    c.setFillColor(HexColor("#f1f4f7"))
    c.rect(0, 0, side_w + 30, H, stroke=0, fill=1)

    # Sidebar
    s = Writer(c, 26, side_w - 10, H - 150)
    s.heading("Contact", rule=False)
    s.text("priya.nair@example.org", size=8.8, link="mailto:priya.nair@example.org")
    s.text("+91 91234 56789", size=8.8)
    s.text("Pune, Maharashtra", size=8.8)
    s.text("linkedin.com/in/priya-nair-demo", size=8.8, color=ACCENT, link="https://linkedin.com/in/priya-nair-demo")
    s.text("github.com/priyanair-demo", size=8.8, color=ACCENT, link="https://github.com/priyanair-demo")
    s.heading("Skills", rule=False)
    for line in [
        "Python", "PyTorch", "scikit-learn", "Pandas", "SQL", "FastAPI", "Docker", "Airflow", "Tableau",
    ]:
        s.bullet(line, size=8.8)
    s.heading("Languages", rule=False)
    s.text("English, Hindi, Malayalam", size=8.8)
    s.heading("Certifications", rule=False)
    s.bullet("TensorFlow Developer Certificate (2024)", size=8.6)
    s.bullet("Databricks Lakehouse Fundamentals (2023)", size=8.6)

    # Main column
    m = Writer(c, side_w + 60, W - side_w - 96, H - 64)
    m.text("Priya Nair", font="Helvetica-Bold", size=26, leading=30)
    m.text("Machine Learning Engineer", size=12.5, color=ACCENT, leading=20)
    m.heading("Profile")
    m.text(
        "Machine learning engineer with two years of experience building recommendation and forecasting systems. "
        "Enjoys taking models from notebook to production with clean data pipelines and measurable business impact.",
        size=9.6,
    )
    m.heading("Work Experience")
    m.text("Machine Learning Engineer", font="Helvetica-Bold", size=10.5)
    m.text("Northwind Retail Analytics, Pune  ·  Jul 2024 – Present", size=9, color=MUTED)
    m.bullet("Shipped a demand-forecasting model (LightGBM) that reduced stock-outs by 18% across 240 stores.")
    m.bullet("Built Airflow pipelines processing 50M daily events with automated data-quality checks.")
    m.gap(4)
    m.text("Data Science Intern", font="Helvetica-Bold", size=10.5)
    m.text("Helix Health Labs, Bengaluru  ·  Jan 2024 – Jun 2024", size=9, color=MUTED)
    m.bullet("Prototyped a patient no-show classifier with 0.87 AUC, now used for appointment reminders.")
    m.heading("Projects")
    m.text("ShelfSense – Product Recommendation Engine", font="Helvetica-Bold", size=10.2)
    m.text("Tech: PyTorch, FastAPI, Redis", size=9, color=MUTED)
    m.bullet("Two-tower retrieval model serving recommendations at p95 latency of 35 ms.")
    m.gap(3)
    m.text("Monsoon – Rainfall Forecasting", font="Helvetica-Bold", size=10.2)
    m.text("Tech: Python, Prophet, Streamlit", size=9, color=MUTED)
    m.bullet("Forecasts district-level rainfall from 30 years of open climate data with an interactive dashboard.")
    m.heading("Education")
    m.text("National Institute of Technology, Calicut", font="Helvetica-Bold", size=10.2)
    m.text("B.Tech, Electronics and Communication Engineering  ·  2020 – 2024  ·  CGPA 8.9", size=9.2)
    m.heading("Awards")
    m.bullet("Runner-up, Inter-NIT Data Science Challenge 2023")
    m.bullet("Published short paper at a regional ML workshop on retail forecasting (2024)")
    c.save()
    return path


if __name__ == "__main__":
    for p in (single_column(), two_column()):
        print("wrote", p.relative_to(OUT.parent.parent))
