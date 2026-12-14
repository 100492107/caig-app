"""Builds 'The Money Reset' spreadsheet template ($12 product) in three currencies.

Run with a Python that has openpyxl:
    python3 build.py            -> writes out/The-Money-Reset-GBP.xlsx, -USD, -EUR
The files open in Google Sheets (File > Import, or upload to Drive), Excel and Numbers.
Only portable functions are used (no data bars, no DATEDIF, no macros) so all three behave the same.
"""
import os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation

INK, PAPER, GREEN, MUSTARD, BLUSH, MUTED = "15302A", "FBF6EE", "1F6B4F", "F2C14E", "F7DBE1", "56605A"
CALC, INPUT, LINE, RED = "E3EFE8", "FFFFFF", "D8CFBD", "F4C7C3"
FONT = "Inter"
MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
CURRENCIES = {"GBP": '"£"#,##0.00', "USD": '"$"#,##0.00', "EUR": '"€"#,##0.00'}

thin = Side(style="thin", color=LINE)
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)


def fill(c):
    return PatternFill("solid", fgColor=c)


def font(size=11, bold=False, color=INK, italic=False):
    return Font(name=FONT, size=size, bold=bold, color=color, italic=italic)


def paper(ws, cols, rows):
    ws.sheet_view.showGridLines = False
    for r in range(1, rows + 1):
        for c in range(1, cols + 1):
            cell = ws.cell(r, c)
            cell.fill = fill(PAPER)
            cell.font = font()


def title(ws, text, sub, width_cols):
    ws["A1"] = "cara&lila"
    ws["A1"].font = font(12, True, GREEN)
    ws["A2"] = text
    ws["A2"].font = font(24, True)
    ws["A3"] = sub
    ws["A3"].font = font(11, False, MUTED)
    ws.row_dimensions[2].height = 34
    ws.row_dimensions[3].height = 20


def header(ws, row, labels, start=1):
    for i, t in enumerate(labels):
        c = ws.cell(row, start + i, t)
        c.fill = fill(INK)
        c.font = font(10, True, PAPER)
        c.alignment = Alignment(horizontal="center" if i else "left", vertical="center", wrap_text=True)
        c.border = BOX
    ws.row_dimensions[row].height = 30


def inp(cell, fmt=None):
    cell.fill = fill(INPUT)
    cell.border = BOX
    if fmt:
        cell.number_format = fmt


def calc(cell, fmt=None, bold=False):
    cell.fill = fill(CALC)
    cell.border = BOX
    cell.font = font(11, bold)
    if fmt:
        cell.number_format = fmt


def key(ws, row):
    ws.cell(row, 1, "White cells: type here.   Green cells: they do the maths, leave them be.").font = font(9, False, MUTED, True)


def build(code, money):
    wb = Workbook()

    # ---------------- Budget (built first so other tabs can point at its rows) ----------------
    bud = wb.active
    bud.title = "Budget"
    paper(bud, 16, 60)
    title(bud, "Your year, one month at a time", "Plan each month at the start, fix it at the end. Every line is yours to rename.", 15)
    key(bud, 4)
    header(bud, 6, ["", *MONTHS, "Year"])
    bud.column_dimensions["A"].width = 40
    for i in range(2, 15):
        bud.column_dimensions[bud.cell(1, i).column_letter].width = 12
    bud.freeze_panes = "B7"

    rows = {}
    r = 7

    def section(name, lines, color):
        nonlocal r
        c = bud.cell(r, 1, name)
        c.font = font(11, True, INK)
        for col in range(1, 15):
            bud.cell(r, col).fill = fill(color)
        r += 1
        first = r
        for ln in lines:
            label, formula = ln if isinstance(ln, tuple) else (ln, None)
            bud.cell(r, 1, label).border = BOX
            bud.cell(r, 1).fill = fill(INPUT)
            for m in range(2, 14):
                cell = bud.cell(r, m)
                if formula:
                    cell.value = formula
                    calc(cell, money)
                else:
                    inp(cell, money)
            calc(bud.cell(r, 14, f"=SUM(B{r}:M{r})"), money)
            rows[label] = r
            r += 1
        last = r - 1
        tot = bud.cell(r, 1, "Total in" if name == "MONEY IN" else f"Total {name.split(' ')[0].lower()}")
        tot.font = font(11, True)
        for m in range(2, 15):
            col = bud.cell(r, m).column_letter
            calc(bud.cell(r, m, f"=SUM({col}{first}:{col}{last})"), money, True)
        rows["total " + name] = r
        r += 2

    section("MONEY IN", ["Pay (after tax)", "Side income", "Other money in"], MUSTARD)
    section("NEEDS (must pay)", ["Rent or mortgage", "Bills (energy, water, local tax)", "Phone and internet",
                                  "Transport", "Food shop", "Debt minimum payments", "Other needs"], BLUSH)
    section("WANTS (nice to have)", ["Eating out and takeaways", "Going out", "Clothes and shopping",
                                     ("Subscriptions (from the Subscriptions tab)", "=Subscriptions!$D$27"), "Treats and gifts", "Other wants"], BLUSH)
    section("SAVINGS (pay yourself)", ["Emergency fund", "Savings pots", "Other saving"], "CFE3D8")

    tin, tn, tw, ts = (rows["total MONEY IN"], rows["total NEEDS (must pay)"],
                       rows["total WANTS (nice to have)"], rows["total SAVINGS (pay yourself)"])
    summary = [("Money out (needs + wants + savings)", "={c}%d+{c}%d+{c}%d" % (tn, tw, ts), money),
               ("LEFT OVER", "={c}%d-{c}%d" % (tin, r), money)]
    out_row = r
    for label, f, fmt in summary:
        bud.cell(r, 1, label).font = font(12, True)
        for m in range(2, 15):
            col = bud.cell(r, m).column_letter
            calc(bud.cell(r, m, f.replace("{c}", col)), fmt, True)
        r += 1
    left_row = r - 1
    for m in range(2, 15):
        bud.cell(left_row, m).font = font(12, True, INK)
    rng = f"B{left_row}:N{left_row}"
    bud.conditional_formatting.add(rng, FormulaRule(formula=[f"B{left_row}<0"], fill=fill(RED)))
    bud.cell(r, 1, "Red means you planned to spend more than comes in. Move something.").font = font(9, False, MUTED, True)
    r += 2

    bud.cell(r, 1, "WHERE IT WENT (share of money in)").font = font(11, True)
    bud.cell(r, 15, "A popular guide").font = font(9, True, MUTED)
    r += 1
    for label, tr, guide in [("Needs", tn, "50%"), ("Wants", tw, "30%"), ("Savings", ts, "20%")]:
        bud.cell(r, 1, label)
        for m in range(2, 15):
            col = bud.cell(r, m).column_letter
            calc(bud.cell(r, m, f'=IF({col}{tin}>0,{col}{tr}/{col}{tin},"")'), "0%")
        bud.cell(r, 15, guide).font = font(10, False, MUTED)
        r += 1
    bud.cell(r, 1, "The 50/30/20 rule is a rough guide, not a law. On a tight budget, needs often take more. That's normal.").font = font(9, False, MUTED, True)
    bud.column_dimensions["O"].width = 16
    BUD = dict(tin=tin, tn=tn, tw=tw, ts=ts, out=out_row, left=left_row)

    # ---------------- Subscriptions ----------------
    sub = wb.create_sheet("Subscriptions")
    paper(sub, 9, 34)
    title(sub, "The subscriptions audit", "Scroll back two months in your banking app. Anything that repeats goes here.", 8)
    key(sub, 4)
    header(sub, 6, ["What is it?", "Cost", "How often?", "Per month", "Per year", "Sign up again today?", "Cancel by", "Saved a year if you cancel"])
    for col, w in zip("ABCDEFGH", [28, 12, 13, 13, 13, 16, 13, 18]):
        sub.column_dimensions[col].width = w
    often = DataValidation(type="list", formula1='"Weekly,Monthly,Yearly"', allow_blank=True)
    yesno = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
    sub.add_data_validation(often)
    sub.add_data_validation(yesno)
    for r in range(7, 27):
        inp(sub.cell(r, 1))
        inp(sub.cell(r, 2), money)
        inp(sub.cell(r, 3))
        often.add(sub.cell(r, 3))
        calc(sub.cell(r, 4, f'=IF(B{r}="","",IF(C{r}="Weekly",B{r}*52/12,IF(C{r}="Yearly",B{r}/12,B{r})))'), money)
        calc(sub.cell(r, 5, f'=IF(D{r}="","",D{r}*12)'), money)
        inp(sub.cell(r, 6))
        yesno.add(sub.cell(r, 6))
        inp(sub.cell(r, 7), "d mmm yyyy")
        calc(sub.cell(r, 8, f'=IF(F{r}="No",E{r},0)'), money)
    sub.cell(27, 1, "Total").font = font(12, True)
    calc(sub.cell(27, 4, "=SUM(D7:D26)"), money, True)
    calc(sub.cell(27, 5, "=SUM(E7:E26)"), money, True)
    calc(sub.cell(27, 8, "=SUM(H7:H26)"), money, True)
    sub.cell(29, 1, "Every 'No' you cancel keeps this much a year:").font = font(12, True)
    calc(sub.cell(29, 5, "=H27"), money, True)
    sub.cell(29, 5).font = font(14, True, GREEN)
    sub.cell(31, 1, "Cara: it's never the big stuff. It's the 4.99s.").font = font(10, False, MUTED, True)
    sub.freeze_panes = "A7"

    # ---------------- Savings pots ----------------
    pot = wb.create_sheet("Savings pots")
    paper(pot, 9, 24)
    title(pot, "Savings pots", "Name each pot after what it's for. 'Savings' is boring. 'Escape fund' is not.", 8)
    key(pot, 4)
    header(pot, 6, ["Pot", "Target", "Saved so far", "Still to save", "Progress", "", "Want it by", "Save a month to get there"])
    for col, w in zip("ABCDEFGH", [26, 13, 13, 13, 16, 7, 13, 18]):
        pot.column_dimensions[col].width = w
    for r in range(7, 17):
        inp(pot.cell(r, 1))
        inp(pot.cell(r, 2), money)
        inp(pot.cell(r, 3), money)
        calc(pot.cell(r, 4, f'=IF(B{r}="","",MAX(0,B{r}-C{r}))'), money)
        calc(pot.cell(r, 5, f'=IF(B{r}="","",REPT("█",ROUND(MIN(1,C{r}/B{r})*10,0))&REPT("░",10-ROUND(MIN(1,C{r}/B{r})*10,0)))'))
        pot.cell(r, 5).font = Font(name="Menlo", size=11, color=GREEN)
        calc(pot.cell(r, 6, f'=IF(B{r}="","",MIN(1,C{r}/B{r}))'), "0%")
        inp(pot.cell(r, 7), "d mmm yyyy")
        calc(pot.cell(r, 8, f'=IF(OR(B{r}="",G{r}=""),"",D{r}/MAX(1,ROUND((G{r}-TODAY())/30.44,0)))'), money)
    pot.cell(17, 1, "All pots").font = font(12, True)
    calc(pot.cell(17, 2, "=SUM(B7:B16)"), money, True)
    calc(pot.cell(17, 3, "=SUM(C7:C16)"), money, True)
    calc(pot.cell(17, 4, "=SUM(D7:D16)"), money, True)
    calc(pot.cell(17, 6, '=IF(B17>0,MIN(1,C17/B17),"")'), "0%", True)
    pot.cell(19, 1, "Cara: £5 counts. It's the habit, not the number.").font = font(10, False, MUTED, True)
    pot.freeze_panes = "A7"

    # ---------------- Debts ----------------
    dbt = wb.create_sheet("Debts")
    paper(dbt, 9, 24)
    title(dbt, "What you owe", "Cards, loans, overdrafts, pay-later plans. Seeing it all in one place is the hard bit. You've started.", 8)
    key(dbt, 4)
    header(dbt, 6, ["Who to", "Owed now", "Interest a year (APR)", "Monthly payment", "Interest this month", "Months to clear at this payment", "Payment day", "Notes"])
    for col, w in zip("ABCDEFGH", [24, 13, 14, 14, 14, 18, 11, 24]):
        dbt.column_dimensions[col].width = w
    for r in range(7, 17):
        inp(dbt.cell(r, 1))
        inp(dbt.cell(r, 2), money)
        inp(dbt.cell(r, 3), "0.0%")
        inp(dbt.cell(r, 4), money)
        calc(dbt.cell(r, 5, f'=IF(B{r}="","",B{r}*C{r}/12)'), money)
        calc(dbt.cell(r, 6, f'=IF(OR(B{r}="",D{r}=""),"",IF(D{r}<=B{r}*C{r}/12,"Never at this payment",ROUNDUP(IF(C{r}=0,B{r}/D{r},NPER(C{r}/12,-D{r},B{r})),0)))'), "0")
        inp(dbt.cell(r, 7))
        inp(dbt.cell(r, 8))
    dbt.cell(17, 1, "Total").font = font(12, True)
    calc(dbt.cell(17, 2, "=SUM(B7:B16)"), money, True)
    calc(dbt.cell(17, 4, "=SUM(D7:D16)"), money, True)
    calc(dbt.cell(17, 5, "=SUM(E7:E16)"), money, True)
    dbt.cell(19, 1, "'Never at this payment' means the payment only covers the interest, so the debt doesn't shrink.").font = font(9, False, MUTED, True)
    dbt.cell(20, 1, "The numbers are estimates: your lender's statement is the real figure. Struggling? Free debt charities can help.").font = font(9, False, MUTED, True)
    dbt.freeze_panes = "A7"

    # ---------------- Monthly reset tick-list ----------------
    tick = wb.create_sheet("Monthly reset")
    paper(tick, 15, 22)
    title(tick, "The 10-minute money reset", "First of every month: kettle on, banking app open, tick them off.", 13)
    header(tick, 5, ["", *MONTHS])
    tick.column_dimensions["A"].width = 44
    for i in range(2, 14):
        tick.column_dimensions[tick.cell(1, i).column_letter].width = 7
    jobs = ["1. Look at the number (your real balance)", "2. List this week's payments", "3. Find the sneaky ones (anything that repeats)",
            "4. Cancel one", "5. Check the 'free' trials", "6. Check your savings are protected", "7. Turn on the alerts",
            "8. Name the pot", "9. Payday autopilot (any amount)", "10. Write down one money question"]
    done = DataValidation(type="list", formula1='"✓"', allow_blank=True)
    tick.add_data_validation(done)
    for i, j in enumerate(jobs):
        r = 6 + i
        tick.cell(r, 1, j).border = BOX
        tick.cell(r, 1).fill = fill(INPUT)
        for m in range(2, 14):
            c = tick.cell(r, m)
            inp(c)
            c.alignment = Alignment(horizontal="center")
            c.font = font(12, True, GREEN)
            done.add(c)
    tick.cell(16, 1, "Done this month (out of 10)").font = font(11, True)
    for m in range(2, 14):
        col = tick.cell(1, m).column_letter
        calc(tick.cell(16, m, f'=COUNTIF({col}6:{col}15,"✓")'), "0", True)
        tick.cell(16, m).alignment = Alignment(horizontal="center")
    tick.cell(18, 1, "Pick ✓ from the little arrow in each box.").font = font(9, False, MUTED, True)

    # ---------------- Start here (summary, made last, moved first) ----------------
    st = wb.create_sheet("Start here", 0)
    paper(st, 8, 40)
    st.column_dimensions["A"].width = 3
    st.column_dimensions["B"].width = 40
    st.column_dimensions["C"].width = 18
    st.column_dimensions["D"].width = 4
    st.column_dimensions["E"].width = 92
    st["B1"] = "cara&lila"
    st["B1"].font = font(12, True, GREEN)
    st["B2"] = "The Money Reset"
    st["B2"].font = font(28, True)
    st["B3"] = "One sitting a month. It does the maths, you make the calls."
    st["B3"].font = font(12, False, MUTED)
    st.row_dimensions[2].height = 40

    st["B5"] = "Pick a month"
    st["B5"].font = font(12, True)
    st["C5"] = "Jan"
    inp(st["C5"])
    st["C5"].font = font(12, True, GREEN)
    st["C5"].alignment = Alignment(horizontal="center")
    mdv = DataValidation(type="list", formula1='"' + ",".join(MONTHS) + '"', allow_blank=False)
    st.add_data_validation(mdv)
    mdv.add(st["C5"])

    def pick(row):
        return f"=INDEX(Budget!$B${row}:$M${row},MATCH($C$5,Budget!$B$6:$M$6,0))"

    lines = [("Money in", pick(BUD["tin"]), money), ("Needs", pick(BUD["tn"]), money), ("Wants", pick(BUD["tw"]), money),
             ("Savings", pick(BUD["ts"]), money), ("LEFT OVER", pick(BUD["left"]), money), (None, None, None),
             ("Subscriptions a year", "=Subscriptions!E27", money), ("You'd keep a year by cancelling the 'No's", "=Subscriptions!H27", money),
             ("Saved in all pots", "='Savings pots'!C17", money), ("Pots progress", "='Savings pots'!F17", "0%"),
             ("Total owed", "=Debts!B17", money), ("Interest this month on what you owe", "=Debts!E17", money),
             ("Reset jobs done this month", "=INDEX('Monthly reset'!$B$16:$M$16,MATCH($C$5,'Monthly reset'!$B$5:$M$5,0))&\" / 10\"", None)]
    r = 7
    for label, f, fmt in lines:
        if label:
            st.cell(r, 2, label).font = font(12, label == "LEFT OVER")
            st.cell(r, 2).border = BOX
            calc(st.cell(r, 3, f), fmt, True)
            st.cell(r, 3).alignment = Alignment(horizontal="right")
        r += 1
    left_cell = "C11"
    st.conditional_formatting.add(left_cell, FormulaRule(formula=["AND(ISNUMBER(C11),C11<0)"], fill=fill(RED)))

    how = ["HOW TO USE IT",
           "1. Budget tab: type what comes in and what you expect to spend this month.",
           "2. Subscriptions tab: list everything that repeats. Mark 'No' on the ones you wouldn't sign up to again.",
           "3. Savings pots: name a pot, give it a target and a date. It tells you what to put in each month.",
           "4. Debts: list what you owe. It shows how long each takes to clear at your current payment.",
           "5. Monthly reset: on the first of the month, tick off the 10 jobs.",
           "6. Come back here, pick the month and see it all on one page.",
           "",
           "Rename any line. Delete what you don't need.",
           "White cells: you type. Green cells: they do the maths.",
           "",
           "Using Google Sheets? File > Make a copy, so it's yours.",
           "",
           "AI-GENERATED CHARACTERS. NOT FINANCIAL ADVICE.",
           "It helps you organise your own numbers. It doesn't tell you what to buy, sell or invest in.",
           "© 2026 Cara & Lila. For your personal use: please don't resell or share it.",
           "caraandlila.com"]
    for i, t in enumerate(how):
        c = st.cell(5 + i, 5, t)
        bold = t.isupper() and t != ""
        c.font = font(10 if not bold else 11, bold, GREEN if bold else INK)
        c.alignment = Alignment(vertical="top")

    for ws in wb.worksheets:
        ws.sheet_properties.tabColor = {"Start here": GREEN, "Budget": MUSTARD}.get(ws.title, "F7DBE1")
        ws.page_setup.orientation = "landscape"
        ws.page_setup.fitToWidth = 1
        ws.sheet_properties.pageSetUpPr.fitToPage = True
        ws.page_setup.fitToHeight = 0
    wb.active = 0
    os.makedirs("out", exist_ok=True)
    path = f"out/The-Money-Reset-{code}.xlsx"
    wb.save(path)
    return path


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    for code, money in CURRENCIES.items():
        print(build(code, money))
