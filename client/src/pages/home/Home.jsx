import Ask from "./ask/Ask";
import Banner from "./Banner";
import Merchant from "./merchant/Merchant";
import Review from "./review/Review";
import SalesTeam from "./salesTeam/SalesTeam";
import OurServices from "./services/OurServices";
import Tracking from "./tracking/Tracking";
import Works from "./works/Works";

const Home = () => {
  return (
    <div>
      <Banner />
      <Works />
      <OurServices />
      <SalesTeam />
      <Tracking />
      <Merchant />
      <Review />
      <Ask />
    </div>
  );
};

export default Home;
