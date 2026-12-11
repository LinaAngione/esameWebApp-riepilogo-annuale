import dayjs from 'dayjs';

// Equivalente a Film
function Summary(id, title, userId, themeId, isPublic, authorName, creationDate, originalAuthor, originalTitle,originalSummaryId) {
    this.id = id;
    this.title = title;
    this.userId = userId;
    this.themeId = themeId;
    this.isPublic = isPublic;
    this.authorName = authorName;
    this.creationDate = dayjs(creationDate);
    this.originalAuthor = originalAuthor || null; 
    this.originalTitle = originalTitle || null;
    this.originalSummaryId=originalSummaryId || null;

    this.toString=()=>{
        return `Summary: ${this.title} by ${this.authorName} (Created on: ${this.creationDate.format('YYYY-MM-DD')})`;   

    }


}

function Page(id, summaryId, imageId, text1, text2, text3, orderIndex, imgPath) {
    this.id = id;
    this.summaryId = summaryId;
    this.imageId = imageId;
    this.text1 = text1;
    this.text2 = text2;
    this.text3 = text3;
    this.orderIndex = orderIndex;
    this.imgPath = imgPath || null; // Percorso immagine (opzionale)
}

export { Summary, Page };