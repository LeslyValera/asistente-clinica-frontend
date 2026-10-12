import { useState } from "react";
import { CalendarX2 } from "lucide-react";
import { appointmentsApi } from "../../services/appointments.api";
import { useAppointments } from "../../hooks/useAppointments";
import AssignDoctorModal from "../../components/appointments/AssignDoctorModal";
import InsuranceLetterModal from "../../components/appointments/InsuranceLetterModal";
import NewAppointmentModal from "../../components/appointments/NewAppointmentModal";
import EditAppointmentModal from "../../components/appointments/EditAppointmentModal";
import CancelAppointmentModal from "../../components/appointments/CancelAppointmentModal";
import RejectLetterModal from "../../components/appointments/RejectLetterModal";
import QueueToolbar from "./QueueToolbar";
import PrivatePendingQueue from "./queues/PrivatePendingQueue";
import SoatPendingQueue from "./queues/SoatPendingQueue";
import LetterApprovalQueue from "./queues/LetterApprovalQueue";
import PaymentPendingQueue from "./queues/PaymentPendingQueue";
import ExpiredPaymentQueue from "./queues/ExpiredPaymentQueue";
import CoordinatedQueue from "./queues/CoordinatedQueue";
import ConfirmedQueue from "./queues/ConfirmedQueue";
import HistoryQueue from "./queues/HistoryQueue";

export default function AppointmentsPage({ section, onUpdateBadges, userRole }) {
  const queue = useAppointments(section, onUpdateBadges);
  const { filtered, reload } = queue;

  const [assignTarget, setAssignTarget] = useState(null);
  const [letterTarget, setLetterTarget] = useState(null);
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const handleAssign = async (id, payload) => {
    await appointmentsApi.coordinarCita(id, payload);
    reload();
  };

  const handleApproveLetter = async (id, numeroAutorizacion) => {
    await appointmentsApi.aprobarCartaSeguro(id, numeroAutorizacion);
    reload();
  };

  const handleRejectLetter = async (id, motivo) => {
    await appointmentsApi.rechazarCarta(id, motivo);
    alert("Carta rechazada. El paciente ha sido notificado.");
    reload();
  };

  const handleAttended = async (id, name) => {
    try {
      await appointmentsApi.marcarAtendido(id);
      alert(`${name} marcado como atendido.`);
      reload();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleNoShow = async (id, name) => {
    if (!window.confirm(`¿Confirmas que ${name} no asistió a su cita?`)) return;
    try {
      await appointmentsApi.marcarNoAsistio(id);
      alert(`Se notificó a ${name} sobre la inasistencia y reagendamiento.`);
      reload();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleConfirmPayment = async (id, name) => {
    if (!window.confirm(`¿Confirmas que ${name} pagó en Caja?`)) return;
    try {
      await appointmentsApi.confirmarPagoPresencial(id);
      alert(`Pago presencial confirmado para ${name}.`);
      reload();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEdit = async (id, payload) => {
    await appointmentsApi.editarCita(id, payload);
    alert("Cita actualizada correctamente.");
    reload();
  };

  const handleCancel = async (id, motivo) => {
    await appointmentsApi.eliminarCita(id, motivo);
    alert("Cita cancelada correctamente.");
    reload();
  };

  return (
    <div className="dashboard-module">
      <QueueToolbar
        section={section}
        userRole={userRole}
        queue={queue}
        onNewAppointment={() => setShowNewAppointment(true)}
      />

      {queue.loading ? (
        <div className="loader-container">
          <div className="loader"></div>
          <span>Sincronizando flujos con el Servidor…</span>
        </div>
      ) : filtered.length === 0 && section !== "coordinadas" ? (
        <div className="empty-state">
          <CalendarX2 size={48} />
          <h3>Bandeja sin registros activos</h3>
          <p>No hay transacciones pendientes de validación en este módulo.</p>
        </div>
      ) : (
        <>
          {section === "particulares" && (
            <PrivatePendingQueue
              appointments={filtered}
              onAssign={setAssignTarget}
              onEdit={setEditTarget}
              onCancel={setCancelTarget}
            />
          )}

          {section === "soat" && (
            <SoatPendingQueue
              appointments={filtered}
              onAssign={setAssignTarget}
              onEdit={setEditTarget}
              onCancel={setCancelTarget}
            />
          )}

          {section === "aprobacion_cartas" && (
            <LetterApprovalQueue
              appointments={filtered}
              onApprove={setLetterTarget}
              onReject={setRejectTarget}
            />
          )}

          {section === "pendiente_pago" && (
            <PaymentPendingQueue
              appointments={filtered}
              onEdit={setEditTarget}
              onCancel={setCancelTarget}
            />
          )}

          {section === "pago_expirado" && (
            <ExpiredPaymentQueue appointments={filtered} onCancel={setCancelTarget} />
          )}

          {section === "coordinadas" && (
            <CoordinatedQueue
              appointments={filtered}
              typeFilter={queue.typeFilter}
              onTypeFilterChange={queue.setTypeFilter}
              privateCount={queue.privateCount}
              insuredCount={queue.insuredCount}
              onConfirmPayment={handleConfirmPayment}
              onAttended={handleAttended}
              onNoShow={handleNoShow}
              onEdit={setEditTarget}
              onCancel={setCancelTarget}
            />
          )}

          {section === "confirmadas" && <ConfirmedQueue appointments={filtered} />}

          {section === "historial" && <HistoryQueue appointments={filtered} />}
        </>
      )}

      {showNewAppointment && (
        <NewAppointmentModal
          onClose={() => setShowNewAppointment(false)}
          onSuccess={() => {
            setShowNewAppointment(false);
            reload();
          }}
        />
      )}
      {assignTarget && (
        <AssignDoctorModal
          cita={assignTarget}
          onClose={() => setAssignTarget(null)}
          onConfirm={handleAssign}
        />
      )}
      {letterTarget && (
        <InsuranceLetterModal
          cita={letterTarget}
          onClose={() => setLetterTarget(null)}
          onConfirm={handleApproveLetter}
        />
      )}
      {editTarget && (
        <EditAppointmentModal
          cita={editTarget}
          onClose={() => setEditTarget(null)}
          onConfirm={handleEdit}
        />
      )}
      {cancelTarget && (
        <CancelAppointmentModal
          cita={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancel}
        />
      )}
      {rejectTarget && (
        <RejectLetterModal
          cita={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleRejectLetter}
        />
      )}
    </div>
  );
}
