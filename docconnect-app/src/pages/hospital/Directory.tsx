import DoctorDirectory from '../../components/shared/DoctorDirectory';

const Directory = () => (
  <DoctorDirectory showAvailability doctorHref={(doctorId) => `/hospital/doctors/${doctorId}`} />
);

export default Directory;
