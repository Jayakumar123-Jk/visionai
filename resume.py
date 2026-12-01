from fpdf import FPDF

class PDF(FPDF):
    def header(self):
        self.set_font("Arial", "B", 14)
        self.cell(0, 10, "JAYA KUMAR G", ln=True, align="L")
        self.set_font("Arial", "", 10)
        self.cell(0, 5, "Phone: +123-456-7890    Email: jayakumar01092005@gmail.com    Website: www.reallygreatsite.com", ln=True)
        self.ln(5)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(5)

    def section_title(self, title):
        self.set_font("Arial", "B", 12)
        self.set_text_color(0)
        self.cell(0, 10, title, ln=True)
        self.set_font("Arial", "", 10)

    def section_body(self, body):
        self.multi_cell(0, 5, body)
        self.ln()

    def add_section(self, title, body):
        self.section_title(title)
        self.section_body(body)

pdf = PDF()
pdf.add_page()
pdf.set_auto_page_break(auto=True, margin=15)
pdf.set_font("Arial", "", 10)

pdf.add_section("ABOUT ME", "Aspiring AI/ML professional with strong foundations in programming and cloud computing. "
                   "Passionate about solving complex problems using modern technologies and tools like Python, YOLOv5, "
                   "and NLP. Dedicated to continuous learning with hands-on experience in projects, coding platforms, and AI tools.")

pdf.section_title("EDUCATION")
pdf.set_font("Arial", "B", 10)
pdf.cell(0, 6, "2021 - Present", ln=True)
pdf.set_font("Arial", "", 10)
pdf.cell(0, 6, "Bachelor of Technology in Artificial Intelligence and Machine Learning", ln=True)
pdf.cell(0, 6, "Kumaraguru College of Technology", ln=True)
pdf.cell(0, 6, "CGPA: 7.8", ln=True)
pdf.ln(3)
pdf.set_font("Arial", "B", 10)
pdf.cell(0, 6, "2018 - 2020", ln=True)
pdf.set_font("Arial", "", 10)
pdf.cell(0, 6, "Higher Secondary", ln=True)
pdf.cell(0, 6, "Jaya Matric Hr. Sec. School, Thiruninravur", ln=True)
pdf.ln()

pdf.section_title("EXPERIENCE")
pdf.set_font("Arial", "B", 10)
pdf.cell(0, 6, "2022 - Present", ln=True)
pdf.set_font("Arial", "", 10)
pdf.cell(0, 6, "AI/ML Student & Cloud Enthusiast", ln=True)
pdf.multi_cell(0, 5, "- Completed AWS Cloud Computing Certification\n"
                    "- Built an object detection model using YOLOv5 Transformer\n"
                    "- Explored AI tools, NLP, Deep Learning, MongoDB, and SQL")
pdf.ln()

pdf.add_section("PROJECT", "Object Detection Using YOLOv5 Transformer\n"
                           "- Designed and implemented an advanced object detection system\n"
                           "- Utilized YOLOv5 with Transformer architecture to enhance accuracy and performance\n"
                           "- Applied deep learning techniques for image recognition and object classification")

pdf.section_title("SKILLS")
skills = ("Programming: Python, C, Java, JavaScript, PHP, XML, HTML, CSS\n"
          "Database: SQL, MongoDB\n"
          "Cloud: AWS Cloud Computing (Certified)\n"
          "AI/ML: NLP, Deep Learning, AI Tools\n"
          "Development Tools: Web Design Tools, Front-End, Version Control\n"
          "Others: UI/UX Design, SEO Fundamentals, Color Theory, Typography")
pdf.section_body(skills)

pdf.add_section("ACHIEVEMENTS", "Solved 40+ coding problems on LeetCode\n"
                                "Continuously exploring and building AI-based tools and solutions")

pdf.section_title("REFERENCES")
pdf.set_font("Arial", "B", 10)
pdf.cell(0, 6, "Niranjan Devi", ln=True)
pdf.set_font("Arial", "", 10)
pdf.cell(0, 6, "CEO of Wardiere Company", ln=True)
pdf.cell(0, 6, "Phone: 123-456-7890    Social: @reallygreatsite", ln=True)
pdf.ln(3)
pdf.set_font("Arial", "B", 10)
pdf.cell(0, 6, "Aarya Agarwal", ln=True)
pdf.set_font("Arial", "", 10)
pdf.cell(0, 6, "HR of Wardiere Company", ln=True)
pdf.cell(0, 6, "Phone: 123-456-7890    Social: @reallygreatsite", ln=True)

pdf.output("Jaya_Kumar_G_Resume.pdf")
