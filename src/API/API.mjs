import { Summary, Page } from '../models/SummaryModels.mjs';

const SERVER_URL = "http://localhost:3001";

//API Login

const logIn = async (credentials) => {
  const response = await fetch(SERVER_URL + '/api/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(credentials),
  });
  if(response.ok) {
    const user = await response.json();
    return user;
  }
  else {
    const errDetails = await response.text();
    throw errDetails;
  }
};

const getUserInfo = async () => {
  const response = await fetch(SERVER_URL + '/api/sessions/current', {
    method: 'GET',
    credentials: 'include',
  });
  const user = await response.json();
  if (response.ok) {
    return user;
  } else {
    throw user;
  }
};

const logOut = async() => {
  const response = await fetch(SERVER_URL + '/api/sessions/current', {
    method: 'DELETE',
    credentials: 'include'
  });
  if (response.ok)
    return null;
}

//API Summaries

const getPublicSummaries= async()=> {
  const response = await fetch(SERVER_URL + '/api/summaries/public');
  if (response.ok) {
    const summaries = await response.json();
    return summaries;
  } else {
    throw new Error('Impossibile recuperare i riepiloghi pubblici');
  }
}

const  getSummaryById= async(id) => {
  
  const response = await fetch(`${SERVER_URL}/api/summaries/${id}`, {
    method: 'GET',
    credentials: 'include', 
  });
  if (response.ok) {
    const row = await response.json();
    //console.log(row);
    const summary= new Summary(
      row.id,
      row.title,
      row.userId,
      row.themeId,
      row.isPublic,
      row.authorName,
      row.creationDate,
      row.originalAuthor,
      row.originalTitle,
      row.pages.map(p => new Page(
        p.id,
        p.summaryId,
        p.imageId,  
        p.text1,
        p.text2,
        p.text3,
        p.orderIndex, 
        p.imgPath
      )),
      row.originalSummaryId
    );
    //console.log(summary);
    return summary
  } else {
    throw new Error('Riepilogo non trovato');
  }
}
const getUserSummaries = async () => {
  const response = await fetch(`${SERVER_URL}/api/summaries/user`, {
    credentials: 'include',
  });

  if (response.ok) {
    return await response.json();
  } else {
    const err = await response.json();
    throw err; 
  }
};

async function addSummary(summaries){

  return await fetch(`${SERVER_URL}/api/summaries`,{
      method: 'POST',
      headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(summaries)
    }).then(handleInvalidResponse)

}
async function updateSummary(summary) {
    return await fetch(`${SERVER_URL}/api/summaries/${summary.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(summary)
    }).then(async (response) => {
        if (response.ok) {
            return null;
        } else {
            const err = await response.json();
            throw err;
        }
    });
}
async function deleteSummary(id) {
  const response = await fetch(`${SERVER_URL}/api/summaries/${id}`, {
    method: 'DELETE',
    credentials: 'include' 
  });
  if (response.ok) {
    return true;
  } else {
    try {
        const errDetail = await response.json();
        throw errDetail.error || "Errore sconosciuto";
    } catch (e) {
        throw "Errore durante la cancellazione";
    }
  }
}

const handleInvalidResponse = async (response) => {
    if (response.ok) {
        return response.json();
    } else {
        const err = await response.json();
        throw err;
    }
};

const API = { logIn, getUserInfo, logOut, getSummaryById, getPublicSummaries, getUserSummaries, addSummary, updateSummary,deleteSummary };
export default API;