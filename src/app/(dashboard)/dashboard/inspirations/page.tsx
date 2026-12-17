import InspirationsTable from "@/src/components/dashboard/inspirations/InspirationsTable";
import DesignStats from "@/src/components/dashboard/overview/DesignStats";


const InspirationsPage = () => {
    return (
       <div className="p-14">
                  <DesignStats/>
                   <div className="mt-8">

                   <InspirationsTable/>
                   </div>
               </div>
    );
};

export default InspirationsPage;