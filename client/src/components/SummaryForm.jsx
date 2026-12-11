import { useState, useEffect } from "react";
import { Button, Form, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { useNavigate, useLocation } from "react-router-dom";
import { themeSummary } from "../models/SummaryModels.mjs";
import dayjs from "dayjs";
import API from '../API/API';
import { NavigationSummary } from "./SummaryView";
import { getImagesForTheme, IMAGE_SETTINGS } from '../utils/ImageSettings.mjs';

const EMPTY_IMAGE_ID = 1;
const DEFAULT_IMG_PATH = 'empty.jpg';

const checkPageHasText = (pageData) => {
    return (pageData.text1 && pageData.text1.trim() !== '') ||
        (pageData.text2 && pageData.text2.trim() !== '') ||
        (pageData.text3 && pageData.text3.trim() !== '');
};

const SummaryForm = (props) => {

    const navigate = useNavigate();
    const location = useLocation();
    const nextpage = location.state?.nextpage || '/';
    const [errors, setErrors] = useState({});
    const [pageError, setPageError] = useState('');

    // Dati utente
    const userId = props.user.id;
    const authorName = props.user.username;

    // Dati templates
    const TEMPLATES = props.template || [];

    // --- STATE ---
    const [step, setStep] = useState(1);
    const [isLoadingData, setIsLoadingData] = useState(false);

    // NUOVO STATO: Gestisce la rotellina durante il salvataggio
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Step 1 Data
    const [title, setTitle] = useState(props.summary ? props.summary.title : "");
    const [isPublic, setIsPublic] = useState(props.summary ? !!props.summary.isPublic : false);
    const [themeId, setThemeId] = useState(props.summary ? props.summary.themeId : 1);

    // Inizializzazione standard
    const [newSummary, setNewSummary] = useState({
        title: '',
        themeId: 1,
        isPublic: 0,
        originalSummaryId: null,
        pages: [
            { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 1 },
            { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 2 },
            { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 3 }
        ]
    });

    // Step 2 DataTemplate
    const [selectedTemplateId, setSelectedTemplateId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Step 3 
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

    // Stato locale per il form di modifica
    const [editPageData, setEditPageData] = useState({
        imageId: '',
        imgPath: '',
        text1: '',
        text2: '',
        text3: ''
    });

    //  1. RECUPERO DATI DAL SERVER
    useEffect(() => {
        const fetchFullSummary = async () => {
            if (props.summary && props.summary.id) {
                try {
                    setIsLoadingData(true);
                    const fullData = await API.getSummaryById(props.summary.id);
                    setTitle(fullData.title);
                    setThemeId(fullData.themeId);
                    setIsPublic(!!fullData.isPublic);
                    setNewSummary(fullData);

                    if (fullData.pages && fullData.pages[0]) {
                        setEditPageData(fullData.pages[0]);
                    }
                } catch (err) {
                    console.error("Errore nel recupero delle pagine:", err);
                    setErrors({ fetch: "Impossibile caricare i dati del riepilogo." });
                } finally {
                    setIsLoadingData(false);
                }
            } else if (props.summary) {
                setTitle(props.summary.title);
                setThemeId(props.summary.themeId);
                setIsPublic(!!props.summary.isPublic);

                setNewSummary(props.summary); 
                if (props.summary.pages && props.summary.pages[0]) {
                    setEditPageData(props.summary.pages[0]);
                }
                setIsLoadingData(false);
            }
            else {
                // quando clicco su "Nuovo" dopo aver cliccato "Duplica",
                // devo resettare tutti i campi.
                setTitle("");
                setThemeId(1);
                setIsPublic(false);
                setStep(1); 
                setCurrentSlideIndex(0);
                setNewSummary({
                    title: '',
                    themeId: 1,
                    isPublic: 0,
                    originalSummaryId: null,
                    pages: [
                        { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 1 },
                        { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 2 },
                        { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 3 }
                    ]
                });
            
                setErrors({});
                setIsLoadingData(false);
            }
        };
        fetchFullSummary();
    }, [props.summary]);


    // 2. FORM EDIT
    
    useEffect(() => {
        if (newSummary.pages && newSummary.pages[currentSlideIndex]) {
            setEditPageData({ ...newSummary.pages[currentSlideIndex] });
        }
    }, [currentSlideIndex, newSummary.pages, step]);


    const handleSlideChange = (index) => {
        setCurrentSlideIndex(index);
        if (newSummary.pages && newSummary.pages[index]) {
            setEditPageData({ ...newSummary.pages[index] });
        }
    };

    const handleEditChange = (field, value) => {
        setEditPageData(prev => {
            const updatedState = { ...prev, [field]: value };
            if (field === 'imgPath') {
                if (IMAGE_SETTINGS[value]) {

                    updatedState.imageId = IMAGE_SETTINGS[value].id;
                }
            }
            return updatedState;
        });
    };

    const handleTestPreview = () => {
        if (!checkPageHasText(editPageData)) {
            setPageError("Devi compilare almeno un campo di testo per questa pagina!");

            return;
        }
        setPageError('');
        setNewSummary(prev => {
            const updatedPages = [...prev.pages];
            updatedPages[currentSlideIndex] = {
                ...updatedPages[currentSlideIndex],
                ...editPageData
            };
            return { ...prev, pages: updatedPages };
        });
    };

    // AGGIUNGI / RIMUOVI PAGINA
    const handleAddPage = () => {
        const newPage = {
            imageId: EMPTY_IMAGE_ID,
            imgPath: DEFAULT_IMG_PATH,
            text1: '', text2: '', text3: '',
            orderIndex: newSummary.pages.length + 1
        };
        const updatedPages = [...newSummary.pages, newPage];
        setNewSummary(prev => ({ ...prev, pages: updatedPages }));
        setCurrentSlideIndex(updatedPages.length - 1);
    };

    const handleRemovePage = () => {
        if (newSummary.pages.length <= 3) return;

        const indexToRemove = currentSlideIndex;
        const updatedPages = newSummary.pages
            .filter((_, idx) => idx !== indexToRemove)
            .map((p, i) => ({ ...p, orderIndex: i + 1 }));

        let newIndex = indexToRemove;
        if (newIndex >= updatedPages.length) {
            newIndex = updatedPages.length - 1;
        }

        setNewSummary(prev => ({ ...prev, pages: updatedPages }));
        setCurrentSlideIndex(newIndex);
    };

    // FILTRI DATI PER TEMA
    const templatesByTheme = TEMPLATES.filter(t => t.themeId === parseInt(themeId));

    // SUCCESSIONE STATI
    const handleNextToStep2 = () => {
        const errs = {};
        if (!title.trim()) errs.title = "Il titolo è obbligatorio";
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }
        setNewSummary(prev => ({
            ...prev,
            title: title,
            themeId: parseInt(themeId),
            isPublic: isPublic ? 1 : 0
        }));
        setErrors({});
        if (props.summary)
            setStep(3);
        else
            setStep(2);
    };

    const handleNextToStep3 = async () => {
        if (selectedTemplateId) {
            setLoading(true);
            try {
                const templateData = await API.getSummaryById(selectedTemplateId);
                setNewSummary(prev => ({
                    ...prev,
                    originalSummaryId: selectedTemplateId,
                    pages: templateData.pages
                }));
            } catch (err) {
                setError(err.message);
                setLoading(false);
                return;
            }
            setLoading(false);
        }
        else {
            // Ripristina le pagine vuote
            setNewSummary(prev => ({
                ...prev,
                originalSummaryId: null,
                pages: [
                    { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 1 },
                    { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 2 },
                    { imageId: EMPTY_IMAGE_ID, imgPath: DEFAULT_IMG_PATH, text1: '', text2: '', text3: '', orderIndex: 3 }
                ]
            }));
            
            setCurrentSlideIndex(0);
            setEditPageData({ 
                imageId: EMPTY_IMAGE_ID, 
                imgPath: DEFAULT_IMG_PATH, 
                text1: '', text2: '', text3: '', 
                orderIndex: 1 
            });
        }
        setErrors({});
        setStep(3);
    };

    // SUBMIT FINALE
    const handleSubmit = async (event) => {
        event.preventDefault();
        setPageError('');
        setErrors({});

        const finalPages = [...newSummary.pages];
        if (finalPages[currentSlideIndex]) {
            finalPages[currentSlideIndex] = {
                ...finalPages[currentSlideIndex],
                ...editPageData
            };
        }
        const emptyPageIndex = finalPages.findIndex(page => !checkPageHasText(page));

        if (emptyPageIndex !== -1) {
            const pageNum = emptyPageIndex + 1;
            setErrors({ submit: `Errore: La pagina ${pageNum} non contiene nessun testo. Compila almeno un campo.` });
            setTimeout(() => {
                setErrors({});
            }, 3000);
        
            setCurrentSlideIndex(emptyPageIndex); 
            setEditPageData(finalPages[emptyPageIndex]);

            return;
        }
        setIsSubmitting(true);


        const summaryData = {
            title: title,
            userId: userId,
            themeId: parseInt(themeId),
            isPublic: isPublic ? 1 : 0,
            authorName: authorName,
            creationDate: dayjs().format('YYYY-MM-DD'),
            originalSummaryId: selectedTemplateId || props.summary?.originalSummaryId || null,
            pages: finalPages
        };

        if (props.summary && props.summary.id) {
            summaryData.id = props.summary.id;
        }

        try {
            
            await props.onSubmit(summaryData);
            navigate(`/user/${userId}`);
        } catch (err) {
            console.error("Errore durante il salvataggio", err);
            setErrors({ submit: "Errore durante il salvataggio. Riprova." });
            setIsSubmitting(false);
        }
    }

    const getSupportedFieldsCount = (imgPath) => {
        if (!imgPath) return 3;
        const settings = IMAGE_SETTINGS[imgPath];
        if (settings) {
            if (settings.max_text_fields !== undefined) return settings.max_text_fields;
            if (settings.positions) return settings.positions.length;
        }
        return 3;
    };

    const supportedFields = getSupportedFieldsCount(editPageData.imgPath);

    return (
        <Form className='block-example border border-primary rounded mt-4 mb-0  px-5 py-4 form-padding' onSubmit={handleSubmit}
        >

        
            {/*STEP 1*/}
            {step === 1 && (
                <>
                    <h4 className="mb-4 text-primary">Info Generali</h4>
                    <Form.Group className='mb-3'>
                        <Form.Label>Titolo</Form.Label>
                        <Form.Control
                            className={errors.title ? 'wrong-field' : ''}
                            type='text' required value={title}
                            onChange={e => setTitle(e.target.value)}
                        />
                        {errors.title && <div className="text-danger small">{errors.title}</div>}
                    </Form.Group>
                    <Form.Group className='mb-3'>
                        <Form.Check
                            type='checkbox' label='Privato'
                            checked={!isPublic}
                            onChange={(e) => setIsPublic(!e.target.checked)}
                        />
                    </Form.Group>
                    {props.summary ? <></> : <Form.Group className='mb-3'>
                        <Form.Label>Tema</Form.Label>
                        <Form.Select value={themeId} onChange={e => setThemeId(parseInt(e.target.value))}>
                            {Object.entries(themeSummary).map(([name, id]) => (
                                <option key={id} value={id}>{name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>}

                    <div className="d-flex justify-content-end mt-4">
                        <Button variant="primary" onClick={handleNextToStep2}>Avanti &rarr;</Button>
                    </div>
                </>
            )}

            {/* STEP 2*/}
            {step === 2 && (
                <>
                    <h4 className="mb-4 text-primary">Scegli Template</h4>
                    <Row className="mb-3">
                        {templatesByTheme.length > 0 ? templatesByTheme.map(t => (
                            <Col key={t.id} md={6} className="mb-3">
                                <Card
                                    className={`h-100 ${selectedTemplateId === t.id ? 'border-primary bg-light' : ''}`}
                                    onClick={() => setSelectedTemplateId(prev => prev === t.id ? null : t.id)}
                                    style={{ cursor: 'pointer', borderWidth: selectedTemplateId === t.id ? '2px' : '1px' }}
                                >
                                    <Card.Body>
                                        <Card.Title>{t.title}</Card.Title>
                                        <Form.Check
                                            type="checkbox"
                                            label="Usa questo template"
                                            checked={selectedTemplateId === t.id}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                setSelectedTemplateId(prev => prev === t.id ? null : t.id);
                                            }}
                                        />
                                    </Card.Body>
                                </Card>
                            </Col>
                        )) : <p>Nessun template disponibile per questo tema.</p>}
                    </Row>
                    {errors.template && <div className="alert alert-danger">{errors.template}</div>}
                    <div className="d-flex justify-content-between mt-4">
                        <Button variant="secondary" onClick={() => setStep(1)}>&larr; Indietro</Button>
                        <Button variant="primary" onClick={handleNextToStep3}>Avanti &rarr;</Button>
                    </div>
                </>
            )}

            {/* STEP 3: ANTEPRIMA E MODIFICA*/}
            {step === 3 && (
                <>
                    <h4 className="mb-4 text-primary">Anteprima e Modifica Contenuti</h4>

                    {isLoadingData ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2">Caricamento dati...</p>
                        </div>
                    ) : (
                        <Row>
                            {/* Anteprima */}
                            <Col md={8}>
                                <div className="border border-dark mb-3">
                                    <NavigationSummary
                                        forceIndex={currentSlideIndex}
                                        pages={newSummary.pages}
                                        summaryView={newSummary}
                                        user={props.user}
                                        customStyle={{ height: '600px', borderRadius: '4px' }}
                                        embedded={true}
                                        onIndexChange={handleSlideChange}
                                    />
                                </div>
                            </Col>

                            {/*Form Modifica */}
                            <Col md={4}>
                                <Card className="bg-light h-100">
                                    <Card.Header className="bg-primary text-white">
                                        Modifica Pagina {currentSlideIndex + 1}
                                    </Card.Header>
                                    <Card.Body>
                                        {/* GESTIONE PAGINE */}
                                        <div className="d-flex justify-content-between mb-3 border-bottom pb-3">
                                            <Button
                                                variant="outline-danger" size="sm" onClick={handleRemovePage}
                                                disabled={newSummary.pages.length <= 3} title="Minimo 3 pagine richieste"
                                            >
                                                Rimuovi Pagina
                                            </Button>

                                            {currentSlideIndex === newSummary.pages.length - 1 && (
                                                <Button
                                                    variant="outline-success" size="sm" onClick={handleAddPage}
                                                >
                                                    Aggiungi Pagina
                                                </Button>
                                            )}
                                        </div>
                                        {pageError && (
                                            <Alert variant="warning" className="p-2 small mb-3" onClose={() => setPageError('')} dismissible>
                                                {pageError}
                                            </Alert>
                                        )}
                                        {/* Form Immagine */}
                                        <Form.Group className="mb-3">
                                            <Form.Label>Scegli Immagine</Form.Label>
                                            <Form.Select
                                                value={editPageData.imgPath || ''}
                                                onChange={(e) => handleEditChange('imgPath', e.target.value)}
                                            >
                                                <option value="">Seleziona...</option>
                                                {getImagesForTheme(themeId).map(img => (
                                                    <option key={img.id} value={img.file_path}>{img.file_path}</option>
                                                ))}
                                            </Form.Select>
                                            {editPageData.imgPath && (
                                                <div className="mt-2 text-center">
                                                    <img
                                                        src={`/images/${editPageData.imgPath}`} alt="Preview"
                                                        style={{ maxHeight: '80px', borderRadius: '4px' }}
                                                    />
                                                    <div className="small text-muted mt-1">
                                                        Supporta {supportedFields} test{supportedFields === 1 ? 'o' : 'i'}
                                                    </div>
                                                </div>
                                            )}
                                        </Form.Group>
                                        <hr />
                                        {/* Campi Testo */}
                                        <Form.Group className="mb-2">
                                            <Form.Label>Testo Principale (Text 1)</Form.Label>
                                            <Form.Control
                                                type="text" value={editPageData.text1 || ''}
                                                onChange={(e) => handleEditChange('text1', e.target.value)}
                                                placeholder="Inserisci testo..." disabled={supportedFields < 1}
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-2">
                                            <Form.Label>Testo Secondario (Text 2)</Form.Label>
                                            <Form.Control
                                                type="text" value={((supportedFields >= 2) && editPageData.text2) ? editPageData.text2 : ''}
                                                onChange={(e) => handleEditChange('text2', e.target.value)}
                                                title={supportedFields < 2 ? "Non disponibile" : ""}
                                                disabled={supportedFields < 2}

                                                className={supportedFields < 2 ? "bg-secondary bg-opacity-10" : ""}
                                                placeholder={supportedFields < 2 ? "Non disponibile" : ""}
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label>Testo Extra (Text 3)</Form.Label>
                                            <Form.Control
                                                as="textarea" rows={2} value={((supportedFields >= 3) && editPageData.text3) ? editPageData.text3 : ''}
                                                onChange={(e) => handleEditChange('text3', e.target.value)}
                                                disabled={supportedFields < 3}
                                                title={supportedFields < 3 ? "Non disponibile" : ""}
                                                className={supportedFields < 3 ? "bg-secondary bg-opacity-10" : ""}
                                                placeholder={supportedFields < 3 ? "Non disponibile" : ""}
                                            />
                                        </Form.Group>

                                        <div className="d-grid gap-2">
                                            <Button variant="info" onClick={handleTestPreview}>
                                                Mostra anteprima e salva
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    )}

                    {errors.submit && <div className="alert alert-danger mt-3">{errors.submit}</div>}

                    <div className="d-flex justify-content-between mt-5 pt-3 border-top">
                        <Button variant="secondary" onClick={() => {
                            if (props.summary) {
                                setStep(1);
                            } else {
                                setStep(2);
                            }
                        }}
                            disabled={isSubmitting}
                        >
                            &larr; Indietro
                        </Button>
                        <Button variant="success" size="lg" type="submit" disabled={isLoadingData || isSubmitting}>
                              {isSubmitting ? (
                                <>
                                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                                    {' '}Salvataggio...
                                </>
                            ) : (
                                "Pubblica Tutto"
                            )}
                 </Button>


                    </div>
                </>
            )}

        </Form>
    );
}
export default SummaryForm;