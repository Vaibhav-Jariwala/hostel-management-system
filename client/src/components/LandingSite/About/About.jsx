import { TeamCard } from "./TeamMember";

function About() {
  const team = [
    { name: "Abdul Ahad", designation: "Front-end Engineer", image: "https://w7.pngwing.com/pngs/81/570/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png" },
    { name: "Muhammad Danish", designation: "Backend Engineer", image: "https://w7.pngwing.com/pngs/81/570/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png" },
    { name: "Muhammad Abubakar", designation: "Front End Developer", image: "https://w7.pngwing.com/pngs/81/570/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png" },
    { name: "Syed Arsal", designation: "Database", image: "https://w7.pngwing.com/pngs/81/570/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png" },
    { name: "Muneeb Ahmed", designation: "Front End Developer", image: "https://w7.pngwing.com/pngs/81/570/png-transparent-profile-logo-computer-icons-user-user-blue-heroes-logo-thumbnail.png" },
  ];

  return (
    <section>
      <div className="hms-page-head" style={{ padding: "20px 48px 0" }}>
        <div>
          <span>OUR TEAM</span>
          <h1>Meet Our Team</h1>
          <p>The people behind this hostel management platform.</p>
        </div>
      </div>
      <div className="team-grid">
        {team.map((member) => (
          <TeamCard member={member} key={member.name} />
        ))}
      </div>
    </section>
  );
}

export { About };
