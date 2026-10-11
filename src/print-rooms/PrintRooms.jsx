import { QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import "./print-rooms.css";

export default function PrintRooms({ teams }) {
  const pagesRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const sortedTeams = [...teams].sort((a, b) => a.code.localeCompare(b.code));
  const pages = Array.from(
    { length: Math.ceil(sortedTeams.length / 20) },
    (_, pageIndex) => sortedTeams.slice(pageIndex * 20, (pageIndex + 1) * 20)
  );

  const downloadPdf = async () => {
    if (!pagesRef.current || isDownloading) return;

    setIsDownloading(true);
    try {
      const { default: html2pdf } = await import("html2pdf.js");
      await html2pdf()
        .set({
          filename: "squad-rooms.pdf",
          image: { type: "png" },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
          jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["css", "legacy"], before: ".print-room-page:not(:first-child)" }
        })
        .from(pagesRef.current)
        .save();
    } catch (error) {
      console.error("Failed to generate squad rooms PDF.", error);
      window.alert("Could not download the squad rooms PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="print-room-root">
      <header className="print-room-controls">
        <a href="#/admin">← Back to command desk</a>
        <button type="button" className="print-room-action" onClick={downloadPdf} disabled={!teams.length || isDownloading}>
          {isDownloading ? "Preparing PDF..." : "Download PDF"}
        </button>
      </header>

      {!sortedTeams.length ? (
        <p className="print-room-empty">No squad rooms have been created yet.</p>
      ) : (
        <section ref={pagesRef} className="print-room-pages" aria-label={`${pages.length}-page squad room print preview`}>
          {pages.map((pageTeams, pageIndex) => (
            <article className="print-room-page" key={pageIndex}>
              <header className="print-room-heading">
                <h1>TRAITOR HUNT · SQUAD ROOMS</h1>
                <p>Scan a squad QR code or enter its room code to join.</p>
                {pages.length > 1 && <span>PAGE {pageIndex + 1} OF {pages.length}</span>}
              </header>
              <div className="print-room-grid">
                {pageTeams.map((team) => {
                  const joinUrl = `${location.origin}/#/join/${encodeURIComponent(team.code)}`;
                  return (
                    <section className="print-room-card" key={team.code}>
                      <div className="print-room-qr">
                        <QRCodeSVG value={joinUrl} size={64} />
                      </div>
                      <div className="print-room-details">
                        <h2>TEAM CODE: {team.code}</h2>
                        <p className="print-room-url"><span>JOIN LINK</span>{joinUrl}</p>
                      </div>
                    </section>
                  );
                })}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
