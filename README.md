🚀 RevuHub – AI-Powered Review Platform

RevuHub is a full-stack product review platform that uses an AI-driven toxicity detection system to automatically moderate user-generated reviews. It delivers a smooth customer experience along with a dedicated admin dashboard for approving or declining submissions.

This project reflects strong, end-to-end expertise across modern full-stack engineering, applied machine learning, and cloud-native DevOps.


🔥Modern Full-Stack Development

- Next.js 16 (App Router) for a scalable frontend + backend architecture

- Full API backend built inside Next.js

- MongoDB Atlas for cloud-hosted collections

- Google OAuth using NextAuth for secure authentication

- Image uploads via Amazon S3 using presigned URLs


🤖 AI Automation (Custom Fine-Tuned Model)

- DistilBERT toxicity classifier fine-tuned on multilingual datasets

- Extended fine-tuning for Hindi abusive & toxic words

- The base model is multilingual, but real-world Indian user reviews frequently include Hinglish/Hindi slang, which standard toxicity datasets don’t fully capture.

- To solve this, we added custom Hindi toxic phrases, hate slurs, profanity variations, and code-mixed text so the classifier can accurately detect toxic content in Indian contexts.

- FastAPI microservice for real-time toxicity analysis

- Automatically blocks abusive/hate content before it is stored

🐳 DevOps + Cloud Architecture

- Fully containerized using Docker

- Multi-service setup: Next.js + FastAPI + MongoDB

- Kubernetes deployments (Minikube for local cluster orchestration)

- GitHub Actions CI/CD pipeline with:

 - Automated Docker image build + push

 - Automated Kubernetes rolling updates
