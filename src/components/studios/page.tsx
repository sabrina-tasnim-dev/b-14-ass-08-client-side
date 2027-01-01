

import { Studio } from "@/types/studio";
import { StudioGrid } from "./studio-grid";
import { studios } from "@/data/studios";
import { API_BASE_URL } from "@/lib/api";

const StudiosPage = async() => {

    const res=await fetch(`${API_BASE_URL}/studios`)
    const data=await res.json()
    console.log(data)

     if (!res.ok) {
    throw new Error("Failed to fetch studios");
  }
  const studios: Studio[] = data.map(
    (studio: Studio & { _id: string }) => ({
      ...studio,
      id: studio._id,
    })
  );
    return (
        <div>
            <StudioGrid studios={studios}/>
        </div>
    );
};

export default StudiosPage;