import { IQuestionAnswerPair } from "./question-answer-pair";

export interface IEntireDocument {
    QuestionAnswerPair: IQuestionAnswerPair[] | IQuestionAnswerPair;
}