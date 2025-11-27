import Header from '../../../shared/components/myAccount/header';
import ProfileHeader from '../../../shared/components/myAccount/profileHeader';
import TabSection from '../../../shared/components/myAccount/tabsSection';

const MyAccount = () => {
    return (
      <div className="space-y-6">
        <Header />
        <ProfileHeader />
        <TabSection />
      </div>
    );
};

export default MyAccount;