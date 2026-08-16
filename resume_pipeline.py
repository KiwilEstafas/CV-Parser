from openai import OpenAI
from dotenv import load_dotenv
import os
import pymupdf

load_dotenv()  # Load environment variables from .env file

api_key = os.getenv("OPENAI_API_KEY")  # Get the API key from environment variables
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=api_key,
)

CV_PATH = r"C:/Users/pauli/Desktop/CV_Paula_Kvist.pdf"  # Path to the CV file

#  Read a Resume/CV file
doc = pymupdf.open(CV_PATH)
content = ""
for page in doc:
    content += page.get_text()



def cv_cleaner(cv_text):
    """
    Cleans the CV text by removing unnecessary whitespace and formatting.
    
    Args:
        cv_text (str): The raw text extracted from the CV.
        
    Returns:
        str: The cleaned CV text.
    """
    # Remove extra whitespace and newlines
    cleaned_text = ' '.join(cv_text.split())
    return cleaned_text

# Extract structured data from the CV
cleaned_content = cv_cleaner(content)

print("Extracted text from CV:")
print(cleaned_content)  # Print the cleaned text from the CV
''''
response = client.chat.completions.create(
    model="openai/gpt-oss-20b:free",
    messages=[
        {
            "role": "system",
            "content": (
                "You are a helpful assistant that extracts "
                "structured data from CVs."
            ),
        },
        {
            "role": "user",
            "content": "Hello. Confirm that you are ready to parse CVs.",
        },
    ],
)

print(response.choices[0].message.content)  # Print the response from the OpenAI API
'''