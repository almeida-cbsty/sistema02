import { FaChalkboardTeacher, FaUserGraduate } from 'react-icons/fa';
import { LuCalendarDays } from 'react-icons/lu';
import { MdAttachMoney } from 'react-icons/md';
import "./CardU.css";

export default function CardsU() {
  return (
    <div className="main-content">
      <h2 className="titulo-painel">Painel Principal</h2>
      <hr className="linha-divisoria" />

      <div className="cards-row">
        {/* CARD 1 - Matrícula confirmada */}
        <div className="widget gradient-blue">
          <div className="card-content">
            <div className="card-header">
              <FaChalkboardTeacher className="card-icon" />
              <h6>Matrícula confirmada</h6>
            </div>
            <div className="card-details">
              <p>Código: 01012020</p>
              <p>Nível 4</p>
              <p>Turma: 1</p>
            </div>
          </div>
        </div>

        {/* CARD 2 - Inscrições */}
        <div className="widget gradient-blue">
          <div className="card-center">
            <FaUserGraduate className="card-icon" />
            <h6>9 Inscrições</h6>
          </div>
        </div>

        {/* CARD 3 - Saldo */}
        <div className="widget gradient-blue">
          <div className="card-center">
            <MdAttachMoney className="card-icon" />
            <h6>Saldo: -2800.00 MZM</h6>
          </div>
        </div>

        {/* CARD 4 - Horário */}
        <div className="widget gradient-blue">
          <div className="card-center">
            <LuCalendarDays className="card-icon" />
            <h6>Horário</h6>
          </div>
        </div>
      </div>
    </div>
  );
}