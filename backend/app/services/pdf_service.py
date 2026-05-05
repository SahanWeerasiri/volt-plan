# PDF report generation using WeasyPrint + Jinja2
# Functions:
#   render_esg_report(report_data: ESGReportData) -> bytes
# Template: app/templates/esg_report.html
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from weasyprint import HTML


def render_esg_report(report_data: dict) -> bytes:
    template_dir = Path(__file__).resolve().parents[1] / "templates"
    env = Environment(
        loader=FileSystemLoader(str(template_dir)),
        autoescape=select_autoescape(["html", "xml"]),
    )
    template = env.get_template("esg_report.html")
    html_content = template.render(**report_data)
    return HTML(string=html_content, base_url=str(template_dir)).write_pdf()
