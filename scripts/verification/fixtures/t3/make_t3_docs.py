from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from PIL import Image, ImageDraw, ImageFont
import os, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
ss = getSampleStyleSheet()
H, B, S = ss["Heading2"], ss["BodyText"], ss["Normal"]

def pdf(name, parts):
    doc = SimpleDocTemplate(os.path.join(OUT, name), pagesize=letter,
                            leftMargin=60, rightMargin=60, topMargin=54, bottomMargin=54)
    flow = []
    for p in parts:
        if isinstance(p, str):
            flow.append(Paragraph(p, B)); flow.append(Spacer(1, 6))
        else:
            flow.append(p); flow.append(Spacer(1, 8))
    doc.build(flow)

def table(rows, widths=None):
    t = Table(rows, colWidths=widths)
    t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                           ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eeeeee")),
                           ("FONTSIZE", (0, 0), (-1, -1), 9), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    return t

def wrap(rows):
    return [[Paragraph(str(c), S) for c in r] for r in rows]

# 1. Contract, 3 March 2026
pdf("Brightline contract.pdf", [
    Paragraph("TEST Brightline Renovations Inc.", H),
    "2210 TEST Industrial Avenue, Unit 4, Ottawa, Ontario K1G 5Z9 &nbsp;|&nbsp; 613-555-0199 &nbsp;|&nbsp; office@brightline-test.example",
    Paragraph("RENOVATION AGREEMENT", H),
    "<b>Date:</b> March 3, 2026<br/><b>Owner:</b> TEST Priya Natarajan, 48 TEST Maple Crescent, Ottawa, Ontario K2C 3J7<br/>"
    "<b>Contractor:</b> TEST Brightline Renovations Inc. (Ontario Corporation No. TEST 2345678)",
    "<b>1. Work.</b> The Contractor will finish the Owner's basement at 48 TEST Maple Crescent: framing, insulation, "
    "drywall and finishing, electrical (8 pot lights, 6 outlets, panel connection by a licensed electrician), "
    "a 3-piece bathroom (toilet, vanity, shower), flooring (luxury vinyl plank, 750 sq ft), and painting.",
    "<b>2. Price.</b> $32,000.00, including HST.",
    "<b>3. Payments.</b> Deposit of $10,000.00 on signing. Progress payment of $12,000.00 when drywall is complete. "
    "Final payment of $10,000.00 on completion and the Owner's final walk-through.",
    "<b>4. Schedule.</b> Start: March 16, 2026. Substantial completion: May 29, 2026.",
    "<b>5. Permits and code.</b> The Contractor will obtain all required permits and do all work to the Ontario Building Code. "
    "Electrical work will be done by a licensed electrical contractor and inspected by the Electrical Safety Authority.",
    "<b>6. Warranty.</b> The Contractor warrants its work against defects in materials and workmanship for one year from completion.",
    "<b>7. Changes.</b> Any change to the work or price must be in writing and signed by both parties.",
    "Signed: <i>P. Natarajan</i> (Owner) &nbsp;&nbsp;&nbsp; Signed: <i>D. Holloway</i>, President, for TEST Brightline Renovations Inc.",
])

# 2. Bank statement, two dates (March and April)
pdf("Bank statement Mar-Apr.pdf", [
    Paragraph("TEST Northshore Credit Union: Chequing Account Statement", H),
    "Account holder: TEST Priya Natarajan, 48 TEST Maple Crescent, Ottawa, Ontario K2C 3J7<br/>"
    "Account: ****4417 &nbsp;&nbsp; Statement period: March 1, 2026 to April 30, 2026",
    table(wrap([["Date", "Description", "Withdrawal", "Deposit", "Balance"],
                ["Mar 1", "Opening balance", "", "", "41,206.18"],
                ["Mar 3", "INTERAC e-Transfer to TEST BRIGHTLINE RENOVATIONS INC. Ref: Deposit basement", "10,000.00", "", "31,206.18"],
                ["Mar 13", "Payroll deposit", "", "3,412.50", "34,618.68"],
                ["Mar 27", "Payroll deposit", "", "3,412.50", "38,031.18"],
                ["Apr 10", "Payroll deposit", "", "3,412.50", "41,443.68"],
                ["Apr 14", "INTERAC e-Transfer to TEST BRIGHTLINE RENOVATIONS INC. Ref: Progress payment drywall", "12,000.00", "", "29,443.68"],
                ["Apr 24", "Payroll deposit", "", "3,412.50", "32,856.18"],
                ["Apr 30", "Closing balance", "", "", "32,856.18"]]),
          widths=[45, 235, 70, 60, 70]),
])

# 3. Text messages, many dates (May 20 to June 12)
msgs = [
    ("May 20, 2026 8:14 a.m.", "Priya", "Hi Derek, nobody came yesterday or today. Are we still on track for May 29?"),
    ("May 20, 2026 6:02 p.m.", "Derek (Brightline)", "Sorry, crew was on another job. Back Monday. Might be a week late."),
    ("May 27, 2026 9:40 a.m.", "Priya", "Still no one here. The bathroom has no shower and the electrical isn't connected. When are you coming?"),
    ("May 28, 2026 7:15 p.m.", "Derek (Brightline)", "Supplier delay on the shower. Next week for sure."),
    ("June 4, 2026 10:05 a.m.", "Priya", "Derek, it's June 4. Nothing has happened in two weeks. Also the drywall seams are cracking and two outlets don't work."),
    ("June 9, 2026 4:48 p.m.", "Priya", "Please call me. I need a date in writing."),
    ("June 12, 2026 11:31 a.m.", "Priya", "Your crew just took all the tools and the leftover flooring and left. Are you abandoning the job?"),
    ("June 12, 2026 11:52 a.m.", "Priya", "Derek please answer."),
]
pdf("Texts with Derek.pdf", [
    Paragraph("Text messages exported from phone: Priya Natarajan and Derek Holloway (TEST Brightline Renovations)", H),
    "Phone numbers: Priya 613-555-0142 &nbsp;|&nbsp; Derek 613-555-0188",
    table(wrap([["Sent", "From", "Message"]] + [list(m) for m in msgs]), widths=[110, 90, 280]),
    "No further replies from 613-555-0188 after May 28, 2026.",
])

# 4. Email from contractor, June 18
pdf("Brightline email June.pdf", [
    Paragraph("Email", H),
    "<b>From:</b> Derek Holloway &lt;office@brightline-test.example&gt;<br/><b>To:</b> Priya Natarajan &lt;priya.natarajan@test-mail.example&gt;<br/>"
    "<b>Date:</b> Thursday, June 18, 2026, 9:12 p.m.<br/><b>Subject:</b> RE: Basement - when are you coming back",
    "Priya,",
    "We have done most of the job. The shower was delayed and we have other jobs booked. We will come back when you pay "
    "the final $10,000. Until then we are not sending a crew. The cracks are normal settling and the outlets are not our problem, "
    "the electrician said the panel was old.",
    "Derek Holloway<br/>President, TEST Brightline Renovations Inc.",
    "<br/><i>--- Original message ---<br/>From: Priya Natarajan, Monday June 15, 2026, 8:30 a.m.<br/>"
    "Derek, your crew removed the tools on June 12. The work is not finished: no shower, no flooring, electrical not connected or inspected, "
    "drywall cracking. Please tell me in writing when you will finish.</i>",
])

# 5. Demand letter July 2 plus Canada Post receipt (two dates)
pdf("Demand letter and Canada Post receipt.pdf", [
    "TEST Priya Natarajan<br/>48 TEST Maple Crescent<br/>Ottawa, Ontario K2C 3J7",
    "July 2, 2026",
    "<b>BY REGISTERED MAIL</b><br/>TEST Brightline Renovations Inc.<br/>Attention: Derek Holloway, President<br/>"
    "2210 TEST Industrial Avenue, Unit 4<br/>Ottawa, Ontario K1G 5Z9",
    "<b>Re: Renovation Agreement dated March 3, 2026: 48 TEST Maple Crescent</b>",
    "You stopped work on my basement on June 12, 2026 and removed your tools. The shower, flooring and painting were never done, the "
    "electrical was never connected or inspected, and the drywall is cracking. Your June 18 email says you will not return unless I pay "
    "the final $10,000, which under our agreement is only due on completion.",
    "I have paid you $22,000. I am getting an estimate from another contractor to finish and repair the work. I ask that you either "
    "return to finish and repair the work by July 17, 2026, or pay me what it costs to finish and repair it beyond the $10,000 I have not paid. "
    "If I do not hear from you by July 17, 2026, I intend to start a claim in the Small Claims Court.",
    "Yours truly,<br/><i>Priya Natarajan</i>",
    Spacer(1, 30),
    Paragraph("CANADA POST: Registered Mail receipt and delivery confirmation", H),
    table(wrap([["Item", "Detail"],
                ["Tracking number", "RN 123 456 789 CA (TEST)"],
                ["Mailed", "July 2, 2026, Ottawa Westgate post office"],
                ["Addressee", "TEST Brightline Renovations Inc., 2210 TEST Industrial Ave Unit 4, Ottawa ON K1G 5Z9"],
                ["Delivered", "July 6, 2026, 10:47 a.m. Signed by: D HOLLOWAY"]]), widths=[120, 360]),
])

# 6. Second contractor's estimate July 25
pdf("Ridgeback estimate.pdf", [
    Paragraph("TEST Ridgeback Contracting Ltd.", H),
    "915 TEST Bank Street, Ottawa, Ontario K1S 3W4 &nbsp;|&nbsp; 613-555-0123",
    Paragraph("INSPECTION NOTES AND ESTIMATE No. 2026-311", H),
    "<b>Date of site visit:</b> July 22, 2026 &nbsp;&nbsp; <b>Estimate date:</b> July 25, 2026<br/>"
    "<b>Client:</b> TEST Priya Natarajan, 48 TEST Maple Crescent, Ottawa K2C 3J7<br/><b>Inspected by:</b> TEST Alan Ferreira, General Contractor (15 years)",
    "<b>Findings:</b> Basement left partly finished. No shower installed; bathroom rough-in only. No flooring. No paint. "
    "Electrical: pot lights and outlets wired but not connected to the panel; no ESA permit or inspection found. Two outlets wired with reversed polarity. "
    "Drywall: seams cracking along 3 walls because joints were not taped and mudded correctly; tape must be removed and redone.",
    table(wrap([["Work", "Cost (incl. HST)"],
                ["Finish bathroom (shower, vanity, toilet, tile)", "$6,100.00"],
                ["Supply and install flooring, 750 sq ft", "$3,400.00"],
                ["Prime and paint", "$1,800.00"],
                ["Electrician: correct wiring, connect to panel, ESA permit and inspection", "$3,950.00"],
                ["Remove and redo drywall joints on 3 walls", "$4,450.00"],
                ["<b>Total</b>", "<b>$19,700.00</b>"]]), widths=[340, 140]),
    "This estimate is valid for 60 days. Photos taken during the visit are kept on file.",
    "<i>A. Ferreira</i>",
])

# 7. Photo log (taken June 15)
pdf("Basement photos.pdf", [
    Paragraph("Photos of my basement: taken June 15, 2026 by Priya Natarajan", H),
    table(wrap([["Photo", "What it shows"],
                ["1", "Bathroom: shower area is bare framing and a drain pipe; no shower base or walls."],
                ["2", "Drywall seam cracking on the north wall, about 1.5 m long."],
                ["3", "Outlet tester showing 'reversed polarity' on the outlet by the stairs."],
                ["4", "Electrical panel: new wires from the basement coiled and not connected."],
                ["5", "Bare concrete floor where vinyl plank flooring should be."]]), widths=[50, 430]),
    "Original photo files are on my phone with the date June 15, 2026.",
])

# Two real image files (phone photos)
def photo(name, title, stamp, draw_fn):
    img = Image.new("RGB", (1200, 900), (200, 196, 188))
    d = ImageDraw.Draw(img)
    draw_fn(d)
    f = None
    for fontname in ("DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "arialbd.ttf", "Arial Bold.ttf", "arial.ttf"):
        try:
            f = ImageFont.truetype(fontname, 34); break
        except Exception:
            pass
    if f is None:
        f = ImageFont.load_default(size=34)
    d.rectangle([0, 820, 1200, 900], fill=(0, 0, 0))
    d.text((20, 838), f"{stamp}   {title}", fill=(255, 200, 0), font=f)
    img.save(os.path.join(OUT, name), quality=88)

def crack(d):
    d.rectangle([0, 0, 1200, 820], fill=(232, 228, 220))
    pts = [(300, 80), (330, 200), (310, 320), (350, 450), (330, 600), (370, 760)]
    d.line(pts, fill=(80, 70, 60), width=6)
    d.line([(600, 0), (600, 820)], fill=(210, 205, 196), width=14)

def shower(d):
    d.rectangle([0, 0, 1200, 820], fill=(180, 170, 150))
    for x in range(150, 1100, 160):
        d.rectangle([x, 60, x + 30, 780], fill=(214, 180, 120))
    d.ellipse([560, 660, 640, 720], fill=(40, 40, 40))

photo("IMG_20260615_101422.jpg", "drywall crack north wall", "2026-06-15 10:14", crack)
photo("IMG_20260615_102031.jpg", "bathroom - no shower", "2026-06-15 10:20", shower)
print("done", sorted(os.listdir(OUT)))
