import PropTypes from "prop-types";

TeamCard.propTypes = {
  member: PropTypes.shape({
    name: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    designation: PropTypes.string.isRequired,
  }).isRequired,
};

function TeamCard({ member }) {
  return (
    <div className="team-card">
      <img src={member.image} alt={member.name} />
      <h3>{member.name}</h3>
      <div style={{ color: "#8290a6", fontSize: 12, marginBottom: 12 }}>{member.designation}</div>
    </div>
  );
}

export { TeamCard };
