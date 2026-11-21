import { FormTokenField } from '@wordpress/components';
import { useDebounce } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useMemo, useState } from '@wordpress/element';
import { decodeEntities } from '@wordpress/html-entities';
import { __ } from '@wordpress/i18n';
import {
	convertEntityToToken,
	getEntityIdFromToken,
	getEntityNameFromToken,
} from '../functions/tokens';

const MAX_POST_SUGGESTIONS = 100;

export default function ({
	attributes,
	helpText = '',
	label = __('Find a post'),
	maxTokens = 1,
	query = {},
	setAttributes,
	additionalFields = [],
	additionalStatuses = [],
}) {
	const { post, searchPostType } = attributes;

	const [searchTerm, setSearchTerm] = useState('');
	const debouncedSearch = useDebounce(setSearchTerm, 300);

	// If search term changes, retrieve results from search endpoint.
	const results = useSelect(
		(select) => {
			const isNumeric = searchTerm.length && !isNaN(searchTerm);

			if (!isNumeric && searchTerm.length < 3) {
				return [];
			}

			const hasAdditionalStatuses = additionalStatuses.length > 0;

			const parsedQuery = {
				per_page: MAX_POST_SUGGESTIONS,
				status: ['publish', ...additionalStatuses].filter(Boolean),
				_fields: [
					'id',
					'title',
					...(hasAdditionalStatuses ? ['status'] : []),
					...additionalFields,
				]
					.filter(Boolean)
					.join(','),
				...query,
			};

			if (isNumeric) {
				parsedQuery.include = [parseInt(searchTerm)];
			} else {
				parsedQuery.search = searchTerm;
			}

			return select('core').getEntityRecords(
				'postType',
				searchPostType,
				parsedQuery
			);
		},
		[
			additionalFields,
			additionalStatuses,
			query,
			searchPostType,
			searchTerm,
		]
	);

	// If search results change, convert them to tokens and set as suggestions.
	const suggestions = useMemo(() => {
		return (results ?? []).map((result) =>
			convertEntityToToken({
				id: result.id,
				name: decodeEntities(result.title.rendered),
				meta: result?.meta,
				status: result?.status,
			})
		);
	}, [results]);

	// User selects result from token field.
	const handleChange = (selection) => {
		setAttributes({
			post: {
				id: selection[0] ? getEntityIdFromToken(selection[0]) : 0,
				name: selection[0] ? getEntityNameFromToken(selection[0]) : '',
				type: searchPostType,
			},
		});
	};

	const parsedProps = {
		label,
		maxLength: maxTokens,
		maxSuggestions: MAX_POST_SUGGESTIONS,
		onChange: handleChange,
		onInputChange: debouncedSearch,
		suggestions,
		value: post?.name ? [post.name] : [],
	};

	if (maxTokens === 1) {
		parsedProps.help = '';
	}

	return (
		<>
			<FormTokenField {...parsedProps} />
			{helpText && (
				<p style={{ fontSize: '12px', color: '#757575' }}>{helpText}</p>
			)}
		</>
	);
}
