import { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  return {
    redirect: {
      destination: "/#features",
      permanent: true,
    },
  };
};

export default function Features() {
  return null;
}
