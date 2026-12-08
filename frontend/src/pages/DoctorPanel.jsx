export default function DoctorPanel() {
  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><p className="eyebrow">CLINIC WORKSPACE</p><h1>Doctor panel</h1></div>
        <p className="muted">Your appointment tools, all together.</p>
      </div>
      <section className="panel doctor-placeholder">
        <span className="doctor-icon">+</span>
        <div><h2>Visit status updates</h2><p>Appointment status controls will appear here.</p></div>
        <span className="coming-soon">COMING SOON</span>
      </section>
    </main>
  );
}
