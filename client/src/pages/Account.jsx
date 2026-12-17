import { useUser } from '../context/AuthContext';
import { Badge, Title } from '../components/Common';
export default function Account() {
  const user = useUser();
  return (
    <>
      <Title
        title="Your account"
        subtitle="Signed-in user and workspace permissions."
      />
      <section className="box padded">
        <h2>{user.name}</h2>
        <p className="my-3">{user.email}</p>
        <Badge value={user.role} />
      </section>
    </>
  );
}
