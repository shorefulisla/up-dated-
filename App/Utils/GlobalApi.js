import { request, gql } from "graphql-request";

const MASTER_URL =
  "https://ap-south-1.cdn.hygraph.com/content/cmcjb11rz00uj07w44ygn1dkz/master";

const getSlider = async () => {
  try {
    const query = gql`
      query GetSlider {
        sliders {
          name
          image {
            url
          }
          id
        }
      }
    `;
    const result = await request(MASTER_URL, query);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching sliders:', error);
    return { success: false, error: error.message };
  }
};
const getCategory = async () => { 
  try {
    const query = gql`
      query GetCategory {
        categories {
          id
          name
          icon {
            url
          }
        }
      }
    `;
    const result = await request(MASTER_URL, query);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching categories:', error);
    return { success: false, error: error.message };
  }
};

const getBusinessList = async () => {
  try {
    const query = gql`
      query getBusinessList {
        businessLists {
          id
          email
          name
          about
          address
          contactPerson
          category {
            name
          }
          images {
            url
          }
        }
      }
    `;
    const result = await request(MASTER_URL, query);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching business list:', error);
    return { success: false, error: error.message };
  }
};

const getBusinessListByCategory = async (category) => {
  try {
    const query =
      gql`
      query getBusinessList {
        businessLists(where: {category: {name: "` +
      category +
      `"}}) {
          id
          email
          name
          about
          address
          contactPerson
          category {
            name
          }
          images {
            url
          }
        }
      }
      `;
    const result = await request(MASTER_URL, query);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching business by category:', error);
    return { success: false, error: error.message };
  }
};

const createBooking = async (data) => {
  const mutationQuery = gql`
    mutation createBooking {
      createBooking(
        data: {
          bookingStatus: Booked,
          businessList: { connect: { id: "`+data.businessId+`" } }
          date: "`+data.date+`"
          time: "`+data.time+`"
          note: "`+data.note+`"
          address: "`+data.address+`"
          userEmail: "`+data.userEmail+`"
          userName: "`+data.userName+`"
        }
      ) {
        id
      }
      publishManyBookings(to: PUBLISHED) {
        count
      }
    }
  `;
  const result = await request(MASTER_URL, mutationQuery);
  return result;
};

const getUserBookings = async (userEmail) => {
  const query =
    gql`
    query getUserBookings {
      bookings(orderBy: publishedAt_DESC, where: {userEmail: "`+userEmail+`"}) {
        time
        userEmail
        userName
        bookingStatus
        date
        note
        address
        id
        businessList {
          id
          images {
            url
          }
          name
          address
          contactPerson
          email
          about
        }
      }
    }    
    `;
  const result = await request(MASTER_URL, query);
  return result;
};

export default {
  getSlider,
  getCategory,
  getBusinessList,
  getBusinessListByCategory,
  createBooking,
  getUserBookings,
};
