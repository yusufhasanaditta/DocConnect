import DoctorDirectory from '../../components/shared/DoctorDirectory';

const Directory = () => (
  <DoctorDirectory doctorHref={(doctorId) => `/app/doctor/${doctorId}`} />
);

export default Directory;
