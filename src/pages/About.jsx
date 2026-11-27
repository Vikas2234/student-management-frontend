
function About() {
  return (
    <div className="dashboard">
      <header className="header">
        <div>
          <h1>About Application</h1>
          <p>Full Stack Student Management System</p>
        </div>
      </header>

      <section className="form-card">
        <h2>Project Overview</h2>

        <p>
          This application helps manage student records
          through a responsive web interface connected
          to a cloud database.
        </p>

        <h3>Technologies Used</h3>

        <ul>
          <li>React.js</li>
          <li>React Router</li>
          <li>Node.js</li>
          <li>Express.js</li>
          <li>MongoDB Atlas</li>
          <li>Mongoose</li>
          <li>REST APIs</li>
        </ul>
      </section>
    </div>
  );
}

export default About;