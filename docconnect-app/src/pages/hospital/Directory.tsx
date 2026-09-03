import DoctorDirectory from '../../components/shared/DoctorDirectory';

const Directory = () => (
  <DoctorDirectory doctorHref={(doctorId) => `/hospital/doctors/${doctorId}`} />
);

export default Directory;
